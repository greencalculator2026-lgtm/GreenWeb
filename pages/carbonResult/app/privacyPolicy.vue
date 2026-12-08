<script setup>
useHead({
    title: '軟體碳排強度(SCI)計算器｜隱私權政策',
    meta: [
        // ====== 基本 SEO ======
        { name: 'description', content: '透過軟體碳排強度(SCI)計算器，快速估算任何軟體在瀏覽與使用時產生的碳排放量，提升對環境永續的意識。' },
        { name: 'keywords', content: '碳排放, 碳排強度, 軟體碳排, 軟體碳足跡, 綠色軟體, sustainability, carbon footprint' },

        // ====== Open Graph (社群平台分享) ======
        { property: 'og:title', content: '軟體碳排強度(SCI)計算器｜瞭解你的軟體對環境的影響' },
        { property: 'og:description', content: '計算並了解你的軟體運作對地球環境的碳排放影響。' },

        // ====== 無障礙與漸進式增強 ======
        { name: 'application-name', content: '軟體碳排強度(SCI)計算器' },
    ]
});

definePageMeta({
    layout: 'appreport'
})

</script>

<template>
    <section id="privacyPolicy" class="section styleLight">
        <div class="container p-5">
            <h1 class="text-center mb-5">隱私權政策</h1>
            <p>
                關貿網路股份有限公司(以下稱本公司) 綠色軟體碳排強度計算機 提供民眾運用與參考，為尊重使用者之隱私權，做以下宣告，以保護使用者權益。
            </p>

            <p>
                本公司重視上網者隱私權之保護，遵守中華民國「個人資料保護法」之規範，一般之瀏覽紀錄，僅作總量之服務分析評估或學術研究，不對個別使用者進行分析。本公司不會以電腦蒐集使用者個人資料，使用者所填寫之資料，將予以嚴密保護，防止被誤用、未經授權的存取或公開。
            </p>

            <h2 class="text-center fs-4 pt-4">APP隱私權聲明</h2>
            <p>
                個人資料之蒐集政策：
                如果您使用本公司服務，我們會保存您輸入的資料與計算結果，由軟體自行產生的相關記錄，包括連線設備的 IP位址、使用時間、使用的行動裝置設備資訊、瀏覽及點選資料紀錄等。
            </p>
        </div>
    </section>
</template>

<style scoped lang="scss">
.section {
    width: 100%;
    height: auto;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 2rem;
    padding-bottom: 5rem;
}

.styleLight {
    background-color: #fdfdfd;
}
</style>