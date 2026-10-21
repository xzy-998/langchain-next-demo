<template>
  <div id="app">
    <headers />
    <router-view></router-view>
  </div>
</template>

<script>
import devPixelRatio from "@/utils/devicePixelRatio.js";
import headers from "./header.vue";
export default {
  components: {
    headers,
  },
  created() {
    // new devPixelRatio().init(); // 初始化页面比例
  },
   mounted() {
    window.onresize = () => {
      return (() => {
        this.$nextTick(() => {
          setScale();
        });
      })();
    };

    function notifyRendererReady() {
      if (window.versions && typeof window.versions.notifyRendererReady === "function") {
        window.versions.notifyRendererReady();
      }
    }
    function setScale() {
      let designWidth = 1920; //设计稿的宽度，根据实际项目调整
      let designHeight = document.documentElement.clientHeight; //设计稿的高度，根据实际项目调整
      let dom = document.querySelector("#app");
      if (dom) {
        dom.style.transform = `scale(${
          document.documentElement.clientWidth / designWidth
        }, ${document.documentElement.clientHeight / designHeight})`;
        dom.style.transformOrigin = "left top";
        dom.style.width = "1920px";
        dom.style.height = `${document.documentElement.clientHeight}` + "px";
      } else {
        setTimeout(() => {
          setScale();
        }, 500);
      }
    }
    setScale();
    this.$nextTick(() => {
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => requestAnimationFrame(notifyRendererReady));
        return;
      }
      notifyRendererReady();
    });
  },
};
</script>

<style lang="less" scoped>
</style>
