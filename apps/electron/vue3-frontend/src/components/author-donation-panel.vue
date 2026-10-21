<script setup lang="ts">
import alipayRewardImage from "../assets/donation/alipay-reward.jpg";
import wechatRewardImage from "../assets/donation/wechat-reward.jpg";
</script>

<template>
  <section class="content-section donation-panel">
    <header class="content-header">
      <div>
        <p class="kicker">SUPPORT THE AUTHOR</p>
        <h1>打赏作者</h1>
        <p>如果这个工具对你有帮助，可以自愿打赏，支持后续维护与功能完善</p>
      </div>
    </header>

    <div class="donation-notice">
      <strong>感谢每一份支持</strong>
      <span>请选择支付宝或微信扫码，打赏完全自愿，扫码前请核对收款方信息。</span>
    </div>

    <div class="donation-grid">
      <article class="donation-card alipay-card">
        <div class="donation-card-heading">
          <span class="donation-provider-mark">支</span>
          <div>
            <h2>支付宝打赏</h2>
            <p>打开支付宝，使用“扫一扫”完成支持</p>
          </div>
        </div>
        <figure class="donation-image-frame">
          <img :src="alipayRewardImage" alt="支付宝打赏二维码" width="1080" height="1620" loading="lazy" />
          <figcaption>支付宝扫码打赏</figcaption>
        </figure>
      </article>

      <article class="donation-card wechat-card">
        <div class="donation-card-heading">
          <span class="donation-provider-mark">微</span>
          <div>
            <h2>微信打赏</h2>
            <p>打开微信，使用“扫一扫”完成支持</p>
          </div>
        </div>
        <figure class="donation-image-frame">
          <img :src="wechatRewardImage" alt="微信打赏二维码" width="1242" height="1660" loading="lazy" />
          <figcaption>微信扫码打赏</figcaption>
        </figure>
      </article>
    </div>
  </section>
</template>
