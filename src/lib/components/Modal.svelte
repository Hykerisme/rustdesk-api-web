<script>
  import { createEventDispatcher } from 'svelte';

  export let open = false;
  export let title = '';
  export let width = '520px';

  const dispatch = createEventDispatcher();

  function close() {
    dispatch('close');
  }

  function onKeydown(event) {
    if (open && event.key === 'Escape') close();
  }
</script>

<svelte:window on:keydown={onKeydown} />

{#if open}
  <div class="modal-backdrop" role="presentation" on:click|self={close}>
    <div
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style="max-width: {width}"
      on:click|stopPropagation
    >
      <header class="modal-header">
        <h3>{title}</h3>
        <button class="modal-close" type="button" aria-label="关闭" on:click={close}>×</button>
      </header>
      <div class="modal-body">
        <slot />
      </div>
      {#if $$slots.footer}
        <footer class="modal-footer">
          <slot name="footer" />
        </footer>
      {/if}
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0, 0, 0, 0.45);
  }

  .modal {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: 90vh;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #ebeef5;
  }

  .modal-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  .modal-close {
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: #909399;
    font-size: 22px;
    line-height: 1;
  }

  .modal-close:hover {
    background: #f5f7fa;
    color: #303133;
  }

  .modal-body {
    padding: 20px;
    overflow-y: auto;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 20px;
    border-top: 1px solid #ebeef5;
    background: #fafafa;
  }
</style>
