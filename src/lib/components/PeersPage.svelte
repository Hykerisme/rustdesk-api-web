<script>
  import { onMount } from 'svelte';
  import { listPeers } from '../api.js';
  import { notify } from '../stores.js';
  import { formatTime, isOnline, timeAgo } from '../format.js';

  let list = [];
  let total = 0;
  let page = 1;
  let pageSize = 10;
  let filterId = '';
  let filterHostname = '';
  let filterUsername = '';
  let loading = true;
  let error = '';

  $: totalPages = Math.max(1, Math.ceil(total / pageSize));

  async function load() {
    loading = true;
    error = '';
    try {
      const data = await listPeers({
        page,
        page_size: pageSize,
        id: filterId.trim(),
        hostname: filterHostname.trim(),
        username: filterUsername.trim()
      });
      list = data?.list || [];
      total = Number(data?.total || 0);
    } catch (err) {
      error = err.message || '加载设备列表失败';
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
    filterId = '';
    filterHostname = '';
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

  async function copyId(value) {
    try {
      await navigator.clipboard.writeText(String(value));
      notify('已复制设备 ID');
    } catch {
      notify('复制失败，请手动复制', 'error');
    }
  }

  onMount(load);
</script>

<div class="page">
  <div class="page-head">
    <div>
      <h2>设备列表</h2>
      <p>查看已登录并上报过信息的客户端设备</p>
    </div>
    <button class="btn" type="button" on:click={load} disabled={loading}>刷新</button>
  </div>

  <div class="card filter-card">
    <form class="toolbar" on:submit|preventDefault={search}>
      <div class="filter-item">
        <label for="peer-id">设备 ID</label>
        <input id="peer-id" class="input" type="text" placeholder="按设备 ID 筛选" bind:value={filterId} />
      </div>
      <div class="filter-item">
        <label for="peer-hostname">主机名</label>
        <input
          id="peer-hostname"
          class="input"
          type="text"
          placeholder="按主机名筛选"
          bind:value={filterHostname}
        />
      </div>
      <div class="filter-item">
        <label for="peer-username">系统用户名</label>
        <input
          id="peer-username"
          class="input"
          type="text"
          placeholder="按系统用户名筛选"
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
            <th>设备 ID</th>
            <th>别名</th>
            <th>主机名</th>
            <th>系统</th>
            <th>版本</th>
            <th>最后在线 IP</th>
            <th>最后在线时间</th>
            <th>所属用户 ID</th>
            <th>创建时间</th>
          </tr>
        </thead>
        <tbody>
          {#if loading}
            <tr>
              <td colspan="9" class="empty-state">加载中…</td>
            </tr>
          {:else if list.length === 0}
            <tr>
              <td colspan="9" class="empty-state">
                暂无设备。客户端登录并连接后会在这里出现。
              </td>
            </tr>
          {:else}
            {#each list as row (row.row_id || row.id)}
              <tr>
                <td>
                  <button class="id-link mono" type="button" title="点击复制" on:click={() => copyId(row.id)}>
                    {row.id || '-'}
                  </button>
                </td>
                <td>{row.alias || '-'}</td>
                <td>{row.hostname || '-'}</td>
                <td>{row.os || '-'}</td>
                <td>{row.version || '-'}</td>
                <td class="mono">{row.last_online_ip || '-'}</td>
                <td>
                  <span class="online-cell">
                    <span class="online-dot" class:on={isOnline(row.last_online_time)}></span>
                    {timeAgo(row.last_online_time)}
                  </span>
                </td>
                <td>{row.user_id || '-'}</td>
                <td class="nowrap">{formatTime(row.created_at)}</td>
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
    width: 170px;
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

  .id-link {
    padding: 0;
    border: none;
    background: transparent;
    color: #409eff;
    font-size: 13px;
    text-align: left;
  }

  .id-link:hover {
    text-decoration: underline;
  }

  .online-cell {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .online-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #c0c4cc;
    flex-shrink: 0;
  }

  .online-dot.on {
    background: #67c23a;
    box-shadow: 0 0 0 2px rgba(103, 194, 58, 0.16);
  }

  .nowrap {
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .filter-item {
      width: 100%;
    }

    .filter-actions {
      width: 100%;
    }
  }
</style>
