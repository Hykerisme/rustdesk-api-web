<script>
  import { onMount } from 'svelte';
  import Modal from './Modal.svelte';
  import {
    createUser,
    deleteUser,
    listGroups,
    listUsers,
    resetUserPassword,
    updateUser
  } from '../api.js';
  import { currentUser, logoutLocal, notify } from '../stores.js';
  import { formatTime, normalizeUsername } from '../format.js';

  let list = [];
  let total = 0;
  let page = 1;
  let pageSize = 10;
  let filterUsername = '';
  let loading = true;
  let error = '';
  let groups = [];

  let formOpen = false;
  let form = blankForm();
  let formError = '';
  let saving = false;

  let passwordOpen = false;
  let passwordTarget = null;
  let newPassword = '';
  let confirmPassword = '';
  let passwordError = '';
  let passwordSaving = false;

  let deleteTarget = null;
  let deleting = false;
  let togglingId = null;

  $: totalPages = Math.max(1, Math.ceil(total / pageSize));

  function blankForm() {
    return {
      id: 0,
      username: '',
      email: '',
      nickname: '',
      group_id: 1,
      is_admin: false,
      status: 1,
      remark: '',
      password: ''
    };
  }

  function groupName(groupId) {
    const group = groups.find((item) => item.id === groupId);
    return group ? group.name : groupId ? `#${groupId}` : '-';
  }

  async function loadGroups() {
    try {
      const data = await listGroups();
      groups = data?.list || [];
    } catch {
      groups = [];
    }
  }

  async function load() {
    loading = true;
    error = '';
    try {
      const data = await listUsers({
        page,
        page_size: pageSize,
        username: filterUsername.trim()
      });
      list = data?.list || [];
      total = Number(data?.total || 0);
    } catch (err) {
      error = err.message || '加载用户列表失败';
      list = [];
      total = 0;
    } finally {
      loading = false;
    }
  }

  function search() {
    page = 1;
    load();
  }

  function resetFilters() {
    filterUsername = '';
    page = 1;
    load();
  }

  function goToPage(target) {
    if (target < 1 || target > totalPages || target === page) return;
    page = target;
    load();
  }

  function onPageSizeChange(event) {
    pageSize = Number(event.currentTarget.value);
    page = 1;
    load();
  }

  function openCreate() {
    form = { ...blankForm(), group_id: groups.length ? groups[0].id : 1 };
    formError = '';
    formOpen = true;
  }

  function openEdit(row) {
    form = {
      id: row.id,
      username: row.username || '',
      email: row.email || '',
      nickname: row.nickname || '',
      group_id: row.group_id || (groups.length ? groups[0].id : 1),
      is_admin: !!row.is_admin,
      status: Number(row.status) === 2 ? 2 : 1,
      remark: row.remark || '',
      password: ''
    };
    formError = '';
    formOpen = true;
  }

  async function submitForm() {
    if (saving) return;
    formError = '';
    const username = form.username.trim();
    if (username.length < 2 || username.length > 32) {
      formError = '用户名长度需为 2-32 个字符';
      return;
    }
    if (!form.group_id) {
      formError = '请选择用户组';
      return;
    }
    if (!form.id && (form.password.length < 4 || form.password.length > 32)) {
      formError = '密码长度需为 4-32 个字符';
      return;
    }

    saving = true;
    try {
      if (form.id) {
        const isSelf = form.username === $currentUser?.username;
        const becomesInactive = Number(form.status) !== 1 || !form.is_admin;
        await updateUser({
          id: form.id,
          username,
          email: form.email.trim(),
          nickname: form.nickname.trim(),
          avatar: '',
          group_id: Number(form.group_id),
          is_admin: !!form.is_admin,
          status: Number(form.status),
          remark: form.remark.trim()
        });
        formOpen = false;
        if (isSelf && becomesInactive) {
          logoutLocal();
          notify('账号状态或权限已变更，请重新登录');
          return;
        }
        notify('用户已更新');
      } else {
        await createUser({
          username,
          email: form.email.trim(),
          nickname: form.nickname.trim(),
          avatar: '',
          group_id: Number(form.group_id),
          is_admin: !!form.is_admin,
          status: Number(form.status),
          remark: form.remark.trim()
        });

        try {
          const normalized = normalizeUsername(username);
          const result = await listUsers({ page: 1, page_size: 100, username: normalized });
          const created = (result?.list || []).find((user) => user.username === normalized);
          if (!created) throw new Error('未找到新建用户');
          await resetUserPassword(created.id, form.password);
        } catch (err) {
          await load();
          throw new Error(`用户已创建，但设置密码失败：${err.message || '请在列表中重置密码'}`);
        }

        notify('用户已创建');
        formOpen = false;
      }
      await load();
    } catch (err) {
      formError = err.message || '保存失败';
    } finally {
      saving = false;
    }
  }

  function openPassword(row) {
    passwordTarget = row;
    newPassword = '';
    confirmPassword = '';
    passwordError = '';
    passwordOpen = true;
  }

  async function submitPassword() {
    if (!passwordTarget || passwordSaving) return;
    passwordError = '';
    if (newPassword.length < 4 || newPassword.length > 32) {
      passwordError = '密码长度需为 4-32 个字符';
      return;
    }
    if (newPassword !== confirmPassword) {
      passwordError = '两次输入的密码不一致';
      return;
    }
    passwordSaving = true;
    try {
      const isSelf = passwordTarget.username === $currentUser?.username;
      await resetUserPassword(passwordTarget.id, newPassword);
      passwordOpen = false;
      if (isSelf) {
        logoutLocal();
        notify('密码已修改，请重新登录');
      } else {
        notify('密码已重置');
      }
    } catch (err) {
      passwordError = err.message || '重置密码失败';
    } finally {
      passwordSaving = false;
    }
  }

  async function toggleStatus(row) {
    if (togglingId) return;
    togglingId = row.id;
    try {
      const nextStatus = Number(row.status) === 1 ? 2 : 1;
      await updateUser({
        id: row.id,
        username: row.username,
        email: row.email || '',
        nickname: row.nickname || '',
        avatar: row.avatar || '',
        group_id: row.group_id,
        is_admin: !!row.is_admin,
        status: nextStatus,
        remark: row.remark || ''
      });
      if (row.username === $currentUser?.username && nextStatus === 2) {
        logoutLocal();
        notify('当前账号已禁用');
        return;
      }
      notify(nextStatus === 1 ? '用户已启用' : '用户已禁用');
      await load();
    } catch (err) {
      notify(err.message || '操作失败', 'error');
    } finally {
      togglingId = null;
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    deleting = true;
    try {
      const target = deleteTarget;
      const isSelf = target.username === $currentUser?.username;
      await deleteUser(target.id);
      deleteTarget = null;
      if (isSelf) {
        logoutLocal();
        notify('账号已删除');
      } else {
        notify('用户已删除');
        await load();
      }
    } catch (err) {
      notify(err.message || '删除失败', 'error');
    } finally {
      deleting = false;
    }
  }

  onMount(() => {
    loadGroups();
    load();
  });
</script>

<div class="page">
  <div class="page-head">
    <div>
      <h2>用户管理</h2>
      <p>创建并管理可以登录 RustDesk 客户端的本地账号</p>
    </div>
    <div class="head-actions">
      <button class="btn" type="button" on:click={load} disabled={loading}>刷新</button>
      <button class="btn btn-primary" type="button" on:click={openCreate}>新建用户</button>
    </div>
  </div>

  <div class="card filter-card">
    <form class="toolbar" on:submit|preventDefault={search}>
      <div class="filter-item">
        <label for="user-filter">用户名</label>
        <input
          id="user-filter"
          class="input"
          type="text"
          placeholder="按用户名搜索"
          bind:value={filterUsername}
        />
      </div>
      <div class="filter-actions">
        <button class="btn btn-primary" type="submit" disabled={loading}>查询</button>
        <button class="btn" type="button" on:click={resetFilters} disabled={loading}>重置</button>
      </div>
    </form>
  </div>

  {#if error}
    <div class="error-banner">{error}</div>
  {/if}

  <div class="card table-card">
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>昵称</th>
            <th>邮箱</th>
            <th>用户组</th>
            <th>角色</th>
            <th>状态</th>
            <th>备注</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#if loading}
            <tr>
              <td colspan="10" class="empty-state">加载中…</td>
            </tr>
          {:else if list.length === 0}
            <tr>
              <td colspan="10" class="empty-state">暂无用户</td>
            </tr>
          {:else}
            {#each list as row (row.id)}
              <tr>
                <td>{row.id}</td>
                <td class="username">{row.username}</td>
                <td>{row.nickname || '-'}</td>
                <td>{row.email || '-'}</td>
                <td>{groupName(row.group_id)}</td>
                <td>
                  {#if row.is_admin}
                    <span class="tag tag-primary">管理员</span>
                  {:else}
                    <span class="tag tag-info">普通用户</span>
                  {/if}
                </td>
                <td>
                  {#if Number(row.status) === 1}
                    <span class="tag tag-success">启用</span>
                  {:else}
                    <span class="tag tag-danger">禁用</span>
                  {/if}
                </td>
                <td class="remark">{row.remark || '-'}</td>
                <td class="nowrap">{formatTime(row.created_at)}</td>
                <td>
                  <div class="row-actions">
                    <button class="btn btn-sm" type="button" on:click={() => openEdit(row)}>编辑</button>
                    <button class="btn btn-sm" type="button" on:click={() => openPassword(row)}>改密</button>
                    <button
                      class="btn btn-sm {Number(row.status) === 1 ? 'btn-warning' : 'btn-success'}"
                      type="button"
                      disabled={togglingId === row.id}
                      on:click={() => toggleStatus(row)}
                    >
                      {Number(row.status) === 1 ? '禁用' : '启用'}
                    </button>
                    <button class="btn btn-sm btn-danger" type="button" on:click={() => (deleteTarget = row)}>
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <span>共 {total} 条记录</span>
      <div class="pagination-actions">
        <select class="select" aria-label="每页条数" value={pageSize} on:change={onPageSizeChange}>
          <option value={10}>10 条/页</option>
          <option value={20}>20 条/页</option>
          <option value={50}>50 条/页</option>
        </select>
        <button class="btn" type="button" disabled={page <= 1 || loading} on:click={() => goToPage(page - 1)}>
          上一页
        </button>
        <span>第 {page} / {totalPages} 页</span>
        <button
          class="btn"
          type="button"
          disabled={page >= totalPages || loading}
          on:click={() => goToPage(page + 1)}
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</div>

<Modal
  open={formOpen}
  title={form.id ? '编辑用户' : '新建用户'}
  width="560px"
  on:close={() => (formOpen = false)}
>
  <form id="user-form" on:submit|preventDefault={submitForm}>
    <div class="form-row">
      <div class="form-field">
        <label for="user-username">用户名</label>
        <input
          id="user-username"
          class="input"
          type="text"
          placeholder="2-32 个字符"
          bind:value={form.username}
          disabled={!!form.id}
        />
        {#if form.id}
          <span class="form-hint">用户名创建后不可修改</span>
        {/if}
      </div>
      <div class="form-field">
        <label for="user-nickname">昵称</label>
        <input id="user-nickname" class="input" type="text" placeholder="可选" bind:value={form.nickname} />
      </div>
    </div>

    {#if !form.id}
      <div class="form-field">
        <label for="user-password">初始密码</label>
        <input
          id="user-password"
          class="input"
          type="password"
          autocomplete="new-password"
          placeholder="4-32 个字符"
          bind:value={form.password}
        />
        <span class="form-hint">用户创建后将自动设置该密码</span>
      </div>
    {/if}

    <div class="form-row">
      <div class="form-field">
        <label for="user-email">邮箱</label>
        <input id="user-email" class="input" type="email" placeholder="可选" bind:value={form.email} />
      </div>
      <div class="form-field">
        <label for="user-group">用户组</label>
        <select id="user-group" class="select" bind:value={form.group_id}>
          {#each groups as group (group.id)}
            <option value={group.id}>{group.name}</option>
          {/each}
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-field">
        <label for="user-status">状态</label>
        <select id="user-status" class="select" bind:value={form.status}>
          <option value={1}>启用</option>
          <option value={2}>禁用</option>
        </select>
      </div>
      <div class="checkbox-field">
        <input id="user-admin" type="checkbox" bind:checked={form.is_admin} />
        <label for="user-admin">管理员</label>
      </div>
    </div>

    <div class="form-field">
      <label for="user-remark">备注</label>
      <input id="user-remark" class="input" type="text" placeholder="可选" bind:value={form.remark} />
    </div>

    {#if formError}
      <div class="form-error">{formError}</div>
    {/if}
  </form>

  <svelte:fragment slot="footer">
    <button class="btn" type="button" disabled={saving} on:click={() => (formOpen = false)}>取消</button>
    <button class="btn btn-primary" type="submit" form="user-form" disabled={saving}>
      {saving ? '保存中…' : '保存'}
    </button>
  </svelte:fragment>
</Modal>

<Modal
  open={passwordOpen}
  title={`重置密码${passwordTarget ? ` · ${passwordTarget.username}` : ''}`}
  width="440px"
  on:close={() => (passwordOpen = false)}
>
  <form id="password-form" on:submit|preventDefault={submitPassword}>
    <div class="form-field">
      <label for="new-password">新密码</label>
      <input
        id="new-password"
        class="input"
        type="password"
        autocomplete="new-password"
        placeholder="4-32 个字符"
        bind:value={newPassword}
      />
    </div>
    <div class="form-field">
      <label for="confirm-password">确认新密码</label>
      <input
        id="confirm-password"
        class="input"
        type="password"
        autocomplete="new-password"
        placeholder="再次输入新密码"
        bind:value={confirmPassword}
      />
    </div>
    {#if passwordTarget && passwordTarget.username === $currentUser?.username}
      <p class="form-hint">修改当前账号密码后需要重新登录。</p>
    {/if}
    {#if passwordError}
      <div class="form-error">{passwordError}</div>
    {/if}
  </form>

  <svelte:fragment slot="footer">
    <button class="btn" type="button" disabled={passwordSaving} on:click={() => (passwordOpen = false)}>
      取消
    </button>
    <button class="btn btn-primary" type="submit" form="password-form" disabled={passwordSaving}>
      {passwordSaving ? '保存中…' : '确认重置'}
    </button>
  </svelte:fragment>
</Modal>

<Modal open={!!deleteTarget} title="删除用户" width="420px" on:close={() => (deleteTarget = null)}>
  <p class="confirm-text">
    确定删除用户 <strong>{deleteTarget?.username}</strong> 吗？该操作不可恢复。
  </p>
  <svelte:fragment slot="footer">
    <button class="btn" type="button" disabled={deleting} on:click={() => (deleteTarget = null)}>取消</button>
    <button class="btn btn-danger" type="button" disabled={deleting} on:click={confirmDelete}>
      {deleting ? '删除中…' : '删除'}
    </button>
  </svelte:fragment>
</Modal>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .page-head h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }

  .page-head p {
    margin: 4px 0 0;
    font-size: 13px;
    color: #909399;
  }

  .head-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
  }

  .filter-card {
    padding: 14px 16px;
  }

  .toolbar {
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 12px;
  }

  .filter-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 220px;
  }

  .filter-item label {
    font-size: 12px;
    color: #606266;
  }

  .filter-actions {
    display: flex;
    gap: 8px;
  }

  .table-card {
    padding: 4px 16px 16px;
  }

  .username {
    font-weight: 600;
    color: #303133;
  }

  .remark {
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nowrap {
    white-space: nowrap;
  }

  .row-actions {
    display: flex;
    gap: 6px;
    white-space: nowrap;
  }

  .confirm-text {
    margin: 0;
    line-height: 1.7;
    color: #606266;
  }

  @media (max-width: 640px) {
    .page-head {
      flex-direction: column;
    }

    .filter-item {
      width: 100%;
    }

    .filter-actions {
      width: 100%;
    }
  }
</style>
