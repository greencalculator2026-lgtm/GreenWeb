<script setup>
</script>

<template>
  <div class="container serviceBlock align-content-center my-md-0 my-5">
    <h2 class="text-center p-0 my-0 mb-md-5">相關淨零公共程式檢測工具</h2>

    <div class="row g-5 m-0 px-5 py-3 p-md-0">
      <!-- 網站碳排放計算 -->
      <div class="col-12 col-md-4">
        <NuxtLink to="#carbonSearch" class="serviceItem bg-light">
          <NuxtImg
            src="/images/imageService1.png"
            alt="前往網站碳排放計算工具"
            format="webp"
            loading="lazy"
          />
        </NuxtLink>
        <p class="serviceTitle">網站碳排放計算</p>
      </div>

      <!-- 手機 APP 碳排放檢測工具 -->
      <!-- <div class="col-6 col-md-3">
        <button
          type="button"
          class="serviceItem bg-light border-0 p-0"
          data-bs-toggle="modal"
          data-bs-target="#scitoolAppModal"
          aria-label="下載手機 APP 碳排放檢測工具"
          tabindex="0"
        >
          <NuxtImg
            src="/images/imageService2.png"
            alt="手機 APP 碳排放檢測工具示意圖"
            format="webp"
            loading="lazy"
          />
        </button>

        <div
          class="modal fade"
          id="scitoolAppModal"
          tabindex="-1"
          aria-labelledby="scitoolAppModalLabel"
          aria-hidden="true"
        >
          <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <p class="modal-title text-black fs-5" id="scitoolAppModalLabel">
                  <strong>下載「手機 APP 碳排放檢測工具」</strong>
                </p>
                <button
                  type="button"
                  class="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="關閉視窗"
                ></button>
              </div>

              <div class="modal-body row px-0 py-md-4 py-4 scitoolAppStyle">
                <div class="col-8 col-md-5 mb-md-0 mb-4">
                  <a
                    href="https://apps.apple.com/us/app/%E8%BB%9F%E9%AB%94%E7%A2%B3%E6%8E%92%E5%BC%B7%E5%BA%A6%E8%A8%88%E7%AE%97%E6%A9%9F/id6755670474"
                    class="linkStyle"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="前往手機 APP 碳排放檢測工具 IOS 系統（另開新視窗）"
                  >
                    <NuxtImg
                      src="/images/Download_on_the_App_Store.svg"
                      alt="IOS系統示意圖"
                      loading="lazy"
                    />
                  </a>
                </div>

                <div class="col-8 col-md-5">
                  <a
                    href="https://play.google.com/store/apps/details?id=com.tradevan.cc"
                    class="linkStyle"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="前往手機 APP 碳排放檢測工具 Android 系統（另開新視窗）"
                  >
                    <NuxtImg
                      src="/images/GetItOnGooglePlay.svg"
                      alt="Android系統示意圖"
                      loading="lazy"
                    />
                  </a>
                </div>
              </div>

              <div class="modal-footer">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-bs-dismiss="modal"
                  aria-label="關閉視窗"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>

        <p class="serviceTitle">手機 APP 碳排放檢測工具</p>
      </div> -->

      <!-- 桌面應用程式碳排放檢測工具 -->
      <div class="col-12 col-md-4">
        <button
          type="button"
          class="serviceItem bg-light border-0 p-0"
          data-bs-toggle="modal"
          data-bs-target="#scitoolModal"
          aria-label="下載桌面應用程式碳排放檢測工具"
          tabindex="0"
        >
          <NuxtImg
            src="/images/imageService3.png"
            alt="桌面應用程式碳排放檢測工具示意圖"
            format="webp"
            loading="lazy"
          />
        </button>

        <div
          class="modal fade"
          id="scitoolModal"
          tabindex="-1"
          aria-labelledby="scitoolModalLabel"
          aria-hidden="true"
        >
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <p class="modal-title text-black fs-5" id="scitoolModalLabel">
                  <strong>下載「桌面應用程式碳排放檢測工具」</strong>
                </p>
                <button
                  type="button"
                  class="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="關閉視窗"
                ></button>
              </div>

              <div class="modal-footer">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-bs-dismiss="modal"
                  aria-label="關閉視窗"
                >
                  取消
                </button>
                <a
                  href="/sci_tool.zip"
                  class="btn btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="前往下載桌面應用程式碳排放檢測工具（另開新視窗）"
                >
                  下載
                </a>
              </div>
            </div>
          </div>
        </div>

        <p class="serviceTitle">桌面應用程式碳排放檢測工具</p>
      </div>

      <!-- 公共程式平台 -->
      <div class="col-12 col-md-4">
        <a
          href="https://code.gov.tw/publicCodes/codeDetail?id=202412011201060011"
          class="serviceItem bg-light"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="前往公共程式平台（另開新視窗）"
        >
          <NuxtImg
            src="/images/imageService4.png"
            alt="公共程式平台示意圖"
            format="webp"
            loading="lazy"
          />
        </a>
        <p class="serviceTitle">公共程式平台</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.serviceBlock {
  position: relative;

  @media screen and (min-width: 768px) {
    width: 75%;
    max-width: 992px;
    padding-bottom: 5rem;
  }
}

.serviceBlock h2,
p {
  color: white;
}

.serviceItem {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 16px;
  display: flex;
  justify-content: center;
  align-items: center;

  img {
    width: 90%;
    height: 90%;
    object-fit: contain;
    transition: opacity 0.2s ease-out;
    -webkit-user-drag: none;
    user-select: none;
  }

  position: relative;
  transition: all ease-out 0.2s;
  transform: scale(1);

  &.developing {
    .developing-text {
      position: absolute;
      font-size: 1.4rem;
      font-weight: 600;
      color: #212529;
      opacity: 0;
      transition: opacity 0.2s ease-out;
    }

    &:hover {
      img {
        opacity: 0;
      }

      .developing-text {
        opacity: 1;
      }
    }
  }
}

.serviceItem:hover,
.serviceItem:focus-visible {
  transform: scale(1.1);
}

.serviceTitle {
  font-size: 1.5rem;
  font-weight: 400;
  text-align: center;
  text-wrap: balance;
  padding-top: 1rem;
}

.scitoolAppStyle {
  display: flex;
  justify-content: center;

  .linkStyle {
    display: block;
    width: 100%;
    max-width: 260px;
    margin: 0 auto;
    text-align: center;
    transition: all ease-out 0.25s;
    transform: scale(1);
  }

  .linkStyle:hover {
    transform: scale(1.08);
  }

  img {
    width: 100%;
    object-fit: contain;
    transition: opacity 0.2s ease-out;
    -webkit-user-drag: none;
    user-select: none;
    pointer-events: none;
  }
}
</style>
