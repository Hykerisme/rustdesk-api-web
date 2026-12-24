<script>
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import { authToken, currentUser, notify } from '../stores.js';
  import { fetchCaptcha, loadLoginOptions, login as loginApi } from '../api.js';

  let username = '';
  let password = '';
  let captcha = '';
  let captchaId = '';
  let captchaImage = '';
  let needCaptcha = false;
  let disablePwd = false;
  let loading = false;
  let error = '';

  function detectPlatform() {
    const platform = (navigator.platform || '').toLowerCase();
    if (platform.includes('mac')) return 'mac';
    if (platform.includes('win')) return 'windows';
    if (platform.includes('linux')) return 'linux';
    return 'web';
  }

  async function refreshCaptcha() {
    try {
      const data = await fetchCaptcha();
      if (data?.captcha) {
        captchaId = data.captcha.id;
        captchaImage = data.captcha.b64;
        captcha = '';
      }
    } catch (err) {
      error = err.message || '验证码加载失败';
    }
  }

  onMount(async () => {
    try {
      const options = await loadLoginOptions();
      if (!options) return;
      needCaptcha = !!options.need_captcha;
      disablePwd = !!options.disable_pwd;
      if (needCaptcha) await refreshCaptcha();
    } catch {
      // The login form still works when login-options is unavailable.
    }
  });

  async function submit() {
    if (loading) return;
    error = '';
    if (!username.trim() || !password) {
      error = '请输入用户名和密码';
      return;
    }
    loading = true;
    try {
      const data = await loginApi(username.trim(), password, {
        platform: detectPlatform(),
        captcha,
        captcha_id: captchaId
      });
      authToken.set(data?.token || '');
      currentUser.set(data);
      notify('登录成功');
    } catch (err) {
      error = err.message || '登录失败';
      if (err.code === 110) {
        needCaptcha = true;
        await refreshCaptcha();
      }
    } finally {
      loading = false;
    }
  }
</script>

<div class="login-page">
  <div class="login-card">
    <img class="logo" src={`${base}/logo.png`} alt="RustDesk" />
    <h1>RustDesk 管理后台</h1>
    <p class="subtitle">自建服务控制台</p>

    {#if disablePwd}
      <div class="notice">
        管理员已禁用密码登录。当前版本仅支持本地账号密码登录，请联系管理员调整服务端配置。
      </div>
    {:else}
      <form on:submit|preventDefault={submit}>
        <div class="field">
          <label for="login-username">用户名</label>
          <input
            id="login-username"
            class="input"
            type="text"
            autocomplete="username"
            placeholder="请输入管理员用户名"
            bind:value={username}
          />
        </div>

        <div class="field">
          <label for="login-password">密码</label>
          <input
            id="login-password"
            class="input"
            type="password"
            autocomplete="current-password"
            placeholder="请输入密码"
            bind:value={password}
          />
        </div>

        {#if needCaptcha}
          <div class="field">
            <label for="login-captcha">验证码</label>
            <div class="captcha-row">
              <input
                id="login-captcha"
                class="input"
                type="text"
                autocomplete="off"
                placeholder="请输入验证码"
                bind:value={captcha}
              />
              {#if captchaImage}
                <button
                  class="captcha-image"
                  type="button"
                  title="点击刷新验证码"
                  on:click={refreshCaptcha}
                >
                  <img src={captchaImage} alt="验证码" />
                </button>
              {/if}
            </div>
          </div>
        {/if}

        {#if error}
          <div class="error-box" role="alert">{error}</div>
        {/if}

        <button class="submit-btn" type="submit" disabled={loading}>
          {loading ? '登录中…' : '登录'}
        </button>
      </form>
    {/if}

    <p class="footer-tip">使用管理员创建的本地账号登录</p>
  </div>
</div>

<style>
  .login-page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 24px;
    background: #2d3a4b;
  }

  .login-card {
    width: 100%;
    max-width: 380px;
    padding: 36px 32px 28px;
    border-radius: 8px;
    background: #283342;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
    text-align: center;
  }

  .logo {
    width: 56px;
    height: 56px;
    border-radius: 12px;
  }

  h1 {
    margin: 14px 0 4px;
    font-size: 20px;
    font-weight: 600;
    color: #fff;
  }

  .subtitle {
    margin: 0 0 24px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    letter-spacing: 0.5px;
  }

  .field {
    margin-bottom: 16px;
    text-align: left;
  }

  .field label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.78);
  }

  .field .input {
    height: 38px;
    background: #fff;
  }

  .captcha-row {
    display: flex;
    gap: 8px;
  }

  .captcha-image {
    flex-shrink: 0;
    width: 120px;
    height: 38px;
    padding: 0;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    background: #fff;
    overflow: hidden;
  }

  .captcha-image img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .error-box {
    margin-bottom: 14px;
    padding: 8px 10px;
    border-radius: 4px;
    background: rgba(245, 108, 108, 0.16);
    border: 1px solid rgba(245, 108, 108, 0.4);
    color: #ffb3b3;
    font-size: 13px;
    text-align: left;
  }

  .submit-btn {
    width: 100%;
    height: 40px;
    border: none;
    border-radius: 4px;
    background: #409eff;
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    transition: background 0.15s ease;
  }

  .submit-btn:hover:not(:disabled) {
    background: #66b1ff;
  }

  .submit-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .notice {
    margin-bottom: 18px;
    padding: 12px;
    border-radius: 4px;
    background: rgba(230, 162, 60, 0.14);
    border: 1px solid rgba(230, 162, 60, 0.38);
    color: #f3d19e;
    font-size: 13px;
    line-height: 1.6;
    text-align: left;
  }

  .footer-tip {
    margin: 20px 0 0;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.35);
  }
</style>
