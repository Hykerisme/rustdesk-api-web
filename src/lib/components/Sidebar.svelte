<script>
  import { createEventDispatcher } from 'svelte';
  import { base } from '$app/paths';

  export let view = 'peers';
  export let collapsed = false;

  const dispatch = createEventDispatcher();

  const items = [
    { id: 'peers', label: '设备列表', hint: '查看已登录设备' },
    { id: 'users', label: '用户管理', hint: '账号与权限' }
  ];
</script>

<aside class="sidebar" class:collapsed>
  <div class="brand">
    <img class="brand-logo" src={`${base}/logo.png`} alt="RustDesk" />
    {#if !collapsed}
      <div class="brand-text">
        <strong>RustDesk</strong>
        <span>管理后台</span>
      </div>
    {/if}
  </div>

  <div class="nav-section">{#if !collapsed}系统{/if}</div>

  <nav class="nav">
    {#each items as item (item.id)}
      <button
        class="nav-item"
        class:active={view === item.id}
        type="button"
        title={item.label}
        on:click={() => dispatch('select', item.id)}
      >
        <span class="nav-icon" aria-hidden="true">
          {#if item.id === 'peers'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" stroke-linecap="round" />
            </svg>
          {:else}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke-linecap="round" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" stroke-linecap="round" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke-linecap="round" />
            </svg>
          {/if}
        </span>
        {#if !collapsed}
          <span class="nav-text">
            <span class="nav-label">{item.label}</span>
            <span class="nav-hint">{item.hint}</span>
          </span>
        {/if}
      </button>
    {/each}
  </nav>

  {#if !collapsed}
    <div class="sidebar-footer">Self-hosted · v0.1</div>
  {/if}
</aside>

<style>
  .sidebar {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 220px;
    height: 100vh;
    position: sticky;
    top: 0;
    background: #2d3a4b;
    color: #fff;
    transition: width 0.2s ease;
    overflow: hidden;
  }

  .sidebar.collapsed {
    width: 64px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 64px;
    padding: 0 16px;
    flex-shrink: 0;
  }

  .sidebar.collapsed .brand {
    justify-content: center;
    padding: 0;
  }

  .brand-logo {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
    overflow: hidden;
  }

  .brand-text strong {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.2px;
  }

  .brand-text span {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.55);
  }

  .nav-section {
    height: 28px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    font-size: 11px;
    color: rgba(255, 255, 255, 0.4);
    letter-spacing: 1px;
    flex-shrink: 0;
  }

  .nav {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0 10px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 46px;
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: rgba(255, 255, 255, 0.78);
    text-align: left;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .sidebar.collapsed .nav-item {
    justify-content: center;
    padding: 8px 0;
  }

  .nav-item:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
  }

  .nav-item.active {
    background: #409eff;
    color: #fff;
  }

  .nav-icon {
    display: inline-flex;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  .nav-icon svg {
    width: 20px;
    height: 20px;
  }

  .nav-text {
    display: flex;
    flex-direction: column;
    line-height: 1.3;
    overflow: hidden;
  }

  .nav-label {
    font-size: 14px;
    white-space: nowrap;
  }

  .nav-hint {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.45);
    white-space: nowrap;
  }

  .nav-item.active .nav-hint {
    color: rgba(255, 255, 255, 0.78);
  }

  .sidebar-footer {
    margin-top: auto;
    padding: 14px 20px;
    font-size: 11px;
    color: rgba(255, 255, 255, 0.35);
    white-space: nowrap;
  }
</style>
