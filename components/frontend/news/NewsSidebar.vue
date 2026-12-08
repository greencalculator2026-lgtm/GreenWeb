<script setup>
import { computed } from "vue";

const props = defineProps({
  categories: { type: Array, required: true },          // [{ id, name }]
  currentCategory: { type: [Number, String], default: null }
});
const emit = defineEmits(["category-change"]);

const selectedId = computed(() => props.currentCategory == null ? null : String(props.currentCategory));
const safeCategories = computed(() => Array.isArray(props.categories) ? props.categories : []);

function isActive(cat) { return String(cat?.id) === selectedId.value; }
function onClick(cat) { emit("category-change", cat.id); }
</script>

<template>
  <div class="newsSidebar d-flex flex-md-wrap justify-content-around p-3">
    <template v-for="(cat, index) in safeCategories" :key="index">
      <button class="btnList btn fw-bold rounded-2 ms-md-0"
        :class="[isActive(cat) ? 'isBtnList' : 'btn-white', index === 0 ? 'mt-md-0 ms-0' : 'mt-md-3 ms-3']"
        :aria-pressed="isActive(cat)" @click="onClick(cat)">
        {{ cat.name }}
      </button>
    </template>
  </div>
</template>


<style scoped>
.newsSidebar {
  height: auto;
  background-color: white;
  margin-bottom: 3rem;
  border-radius: 6px;
  border: 1px solid #2F334A;
}

.btnList:hover,
.btnList:active {
  background-color: #4C5D87;
  color: white;
}

.btnList:focus {
  border: 1px solid #3D435F;
  box-shadow: 0px 2px 2px #55C8F2;
}

.isBtnList {
  background-color: #3D435F;
  box-shadow: 0px 2px 2px #55C8F2;
  color: white;
}

@media screen and (min-width: 768px) {
  .newsSidebar .btnList {
    width: 100%;
    font-size: large;
    margin-top: 10px;
  }
}
</style>