<script>
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import Header from '$lib/components/Header.svelte';
  import Login from '$lib/components/Login.svelte';
  import Modal from '$lib/components/Modal.svelte';
  import PeersPage from '$lib/components/PeersPage.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import Toasts from '$lib/components/Toasts.svelte';
  import UsersPage from '$lib/components/UsersPage.svelte';
  import { changeCurrentPassword, fetchCurrentUser, logout as logoutApi } from '$lib/api.js';
  import { authToken, currentUser, logoutLocal, notify } from '$lib/stores.js';

  let ready = false;
  let view = 'peers';
  let sidebarCollapsed = false;

  let showChangePwd = false;
  let oldPassword = '';
  let newPassword = '';
  let confirmPassword = '';
  let pwdError = '';
  let pwdSaving = false;

  $: title = view === 'users' ? '用户管理' : '设备列表';

  onMount(async () => {
    if (!get(authToken)) {
      ready = true;
      return;
    }
    try {
      const data = await fetchCurrentUser();
      currentUser.set(data);
      if (data?.token) authToken.set(data.token);
    } catch {
      logoutLocal();
    } finally {
      ready = true;
    }
  });

  async function handleLogout() {
    await logoutApi();
    view = 'peers';
    showChangePwd = false;
    notify('已退出登录', 'info');
  }

  function openChangePwd() {
    oldPassword = '';
    newPassword = '';
    confirmPassword = '';
    pwdError = '';
    showChangePwd = true;
  }

  async function submitChangePwd() {
    if (pwdSaving) return;
    pwdError = '';
    if (!oldPassword || !newPassword) {
      pwdError = '请输入旧密码和新密码';
      return;
    }
    if (newPassword.length < 4 || newPassword.length > 32) {
      pwdError = '新密码长度需为 4-32 个字符';
      return;
    }
    if (newPassword !== confirmPassword) {
      pwdError = '两次输入的新密码不一致';
      return;
    }
    pwdSaving = true;
    try {
      await changeCurrentPassword(oldPassword, newPassword);
      showChangePwd = false;
      logoutLocal();
      notify('密码已修改，请重新登录');
    } catch (err) {
      pwdError = err.message || '修改密码失败';
    } finally {
      pwdSaving = false;
    }
  }
</script>

<Toasts />

{#if !ready}
  <div class="boot-screen">
    <div class="spinner" aria-hidden="true"></div>
    <p>正在验证登录状态…</p>
  </div>
{:else if !$currentUser}
  <Login />
{:else}
  <div class="app-shell">
    <Sidebar view={view} collapsed={sidebarCollapsed} on:select={(event) => (view = event.detail)} />
    <div class="app-main">
      <Header
        user={$currentUser}
        {title}
        on:toggle={() => (sidebarCollapsed = !sidebarCollapsed)}
        on:change-password={openChangePwd}
        on:logout={handleLogout}
      />
      <main class="content">
        {#if view === 'peers'}
          <PeersPage />
        {:else}
          <UsersPage />
        {/if}
      </main>
    </div>
  </div>

  <Modal
    open={showChangePwd}
    title="修改登录密码"
    width="440px"
    on:close={() => (showChangePwd = false)}
  >
    <form id="cur-pwd-form" on:submit|preventDefault={submitChangePwd}>
      <div class="form-field">
        <label for="cur-old-password">旧密码</label>
        <input
          id="cur-old-password"
          class="input"
          type="password"
          autocomplete="current-password"
          placeholder="请输入当前密码"
          bind:value={oldPassword}
        />
      </div>
      <div class="form-field">
        <label for="cur-new-password">新密码</label>
        <input
          id="cur-new-password"
          class="input"
          type="password"
          autocomplete="new-password"
          placeholder="4-32 个字符"
          bind:value={newPassword}
        />
      </div>
      <div class="form-field">
        <label for="cur-confirm-password">确认新密码</label>
        <input
          id="cur-confirm-password"
          class="input"
          type="password"
          autocomplete="new-password"
          placeholder="再次输入新密码"
          bind:value={confirmPassword}
        />
      </div>
      <p class="form-hint">修改成功后当前登录会失效，需要使用新密码重新登录。</p>
      {#if pwdError}
        <div class="form-error">{pwdError}</div>
      {/if}
    </form>

    <svelte:fragment slot="footer">
      <button class="btn" type="button" disabled={pwdSaving} on:click={() => (showChangePwd = false)}>
        取消
      </button>
      <button class="btn btn-primary" type="submit" form="cur-pwd-form" disabled={pwdSaving}>
        {pwdSaving ? '保存中…' : '确认修改'}
      </button>
    </svelte:fragment>
  </Modal>
{/if}

<style>
  .app-shell {
    display: flex;
    min-height: 100vh;
  }

  .app-main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }

  .content {
    flex: 1;
    min-width: 0;
    padding: 18px 20px 32px;
  }

  .boot-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    min-height: 100vh;
    color: #909399;
    font-size: 13px;
  }

  .spinner {
    width: 28px;
    height: 28px;
    border: 3px solid #e4e7ed;
    border-top-color: #409eff;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 640px) {
    .content {
      padding: 12px 10px 24px;
    }
  }
</style>
