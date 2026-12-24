<script>
  import { toasts, dismissToast } from '../stores.js';
</script>

<div class="toast-wrap" aria-live="polite">
  {#each $toasts as toast (toast.id)}
    <button
      class="toast {toast.type}"
      type="button"
      on:click={() => dismissToast(toast.id)}
    >
      {toast.message}
    </button>
  {/each}
</div>

<style>
  .toast-wrap {
    position: fixed;
    bottom: 20px;
    right: 16px;
    z-index: 2000;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: min(360px, calc(100vw - 32px));
  }

  .toast {
    display: block;
    width: 100%;
    padding: 10px 14px;
    border: 1px solid #ebeef5;
    border-left-width: 4px;
    border-radius: 4px;
    background: #fff;
    color: #303133;
    text-align: left;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    animation: toast-in 0.18s ease-out;
  }

  .toast.success {
    border-left-color: #67c23a;
  }

  .toast.error {
    border-left-color: #f56c6c;
  }

  .toast.info {
    border-left-color: #409eff;
  }

  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
