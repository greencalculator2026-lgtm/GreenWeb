<!-- components/frontend/guidelines/AccordionDetail.vue -->
<script setup>
// 移除 useFetchData 的引用
// import { useFetchData } from '~/composables/useFetchData'

const props = defineProps({
    id: {
        type: Number,
        required: true
    }
})

// 🔄 修改處：改用原生 useFetch 並設定 CSR (Client-Side Rendering)
// 這樣只有當使用者點開 Accordion (元件掛載) 時，才會在瀏覽器端發送請求
const { data: response, status, error } = await useFetch(`/api/assessments/${props.id}`, {
    server: false, // 僅在客戶端執行
    lazy: true     // 非阻塞
})

const detail = computed(() => response.value?.data || {})

</script>

<template>
    <div class="text-end">
        <button type="button" class="btn btnStyle" data-bs-toggle="modal" :data-bs-target="`#${detail.id}`">
            查看詳細資訊
        </button>
    </div>

    <div v-if="detail.id" class="modal fade" :id="detail.id" tabindex="-1" role="dialog" aria-modal="true"
        :aria-labelledby="`${detail.id}Label`" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title my-2" :id="`${detail.id}Label`">{{ detail.item }}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="關閉"></button>
                </div>
                <div class="modal-body">
                    <div v-if="status === 'pending'" class="text-center py-5">
                        <div class="spinner-border text-primary" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                    </div>
                    
                    <div v-else class="container-fluid">
                        <dl class="row border-bottom border-dark pb-3">
                            <div class="col">
                                <dt>永續性影響：</dt>
                                <dd>{{ detail.sustainability_impact }}</dd>
                            </div>
                            <div class="col">
                                <dt>需投入之資源：</dt>
                                <dd>{{ detail.required_resources }}</dd>
                            </div>
                            <div class="col">
                                <dt>GRI305 排放影響：</dt>
                                <dd>{{ detail.gri305_impact }}</dd>
                            </div>
                        </dl>

                        <div v-if="detail.success_criteria" class=" py-3">
                            <template v-for="(item, index) in detail.success_criteria" :key="index">
                                <div v-html="item" class="fs-6 py-2"
                                    :class="{ 'border-bottom': index + 1 !== detail.success_criteria.length }">
                                </div>
                            </template>
                        </div>

                        <div class="row border-top border-dark pt-3">
                            <p class="text-center mb-2"><strong class="fs-4">效益</strong></p>
                            <p v-html="detail.benefits" class="m-0"></p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal"
                        aria-label="關閉視窗">關閉</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.btnStyle {
    background: none;
    border: 1px solid #212529;
}

.btnStyle:hover,
.btnStyle:active {
    background: #55C8F2;
    border: 1px solid #55C8F2;
}

.btnStyle:focus-visible {
    border: 2px solid #3D435F;
    transform: translateY(-2px);
}

.modal-body {
    max-height: 60vh;

    dl {
        font-size: large;
        text-align: center;
        font-weight: bold;

        dt,
        dd {
            margin: 0;
        }
    }
}
</style>