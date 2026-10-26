try {
  if (localStorage.getItem('electron-workbench-theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
  }
} catch (error) {}
