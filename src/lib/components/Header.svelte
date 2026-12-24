<script>
  import { createEventDispatcher } from 'svelte';
  import { initial } from '../format.js';

  export let user = null;
  export let title = '';

  const dispatch = createEventDispatcher();
</script>

<header class="header">
  <div class="header-left">
    <button
      class="icon-btn"
      type="button"
      aria-label="展开或收起侧栏"
      on:click={() => dispatch('toggle')}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
      </svg>
    </button>
    <h1>{title}</h1>
  </div>

  <div class="header-right">
    <button class="header-btn" type="button" on:click={() => dispatch('change-password')}>
      修改密码
    </button>
    <div class="user-chip" title={user?.username || ''}>
      <span class="avatar">{initial(user?.nickname || user?.username)}</span>
      <span class="user-name">{user?.nickname || user?.username || 'admin'}</span>
    </div>
    <button class="header-btn" type="button" on:click={() => dispatch('logout')}>
      退出登录
    </button>
  </div>
</header>

<style>
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    height: 52px;
    padding: 0 16px;
    background: #3f454b;
    color: #fff;
    position: sticky;
    top: 0;
    z-index: 100;
    flex-shrink: 0;
  }

  .header-left,
  .header-right {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .header-left h1 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: #fff;
    flex-shrink: 0;
  }

  .icon-btn:hover {
    background: rgba(255, 255, 255, 0.12);
  }

  .icon-btn svg {
    width: 18px;
    height: 18px;
  }

  .header-btn {
    height: 30px;
    padding: 0 10px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 4px;
    background: transparent;
    color: rgba(255, 255, 255, 0.85);
    font-size: 12px;
    white-space: nowrap;
  }

  .header-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }

  .user-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 190px;
    min-width: 0;
  }

  .avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #409eff;
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .user-name {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.85);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 640px) {
    .header {
      padding: 0 10px;
    }

    .user-name {
      display: none;
    }

    .header-btn {
      padding: 0 7px;
    }
  }
</style>
