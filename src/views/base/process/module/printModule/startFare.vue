<template>
  <!-- 起步价设置 -->
  <div class="start-fare" v-if="tabName == 'startFare'">
    <div>
      <span>起步价<el-input
        :readonly="isChange == '2'"
        v-model="startingPrice"
        placeholder="请填写"
        style="width: 60px; font-size: 12px"
      />元   
      </span>
      <span>基础{{strategy != '3' ? '印数' : '平方米'}}为<el-input
        :readonly="isChange == '2'"
        v-model="basicCount"
        placeholder="请填写"
        style="width: 60px; font-size: 12px"
      />不足基础{{strategy != '3' ? '印数' : '平方米'}}按基础{{strategy != '3' ? '印数' : '平方米'}}计算</span>
    </div>
    <div>
      <span>版费另加<el-input
        :readonly="isChange == '2'"
        v-model="editionFee"
        placeholder="请填写"
        style="width: 60px; font-size: 12px"
      />元</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'startFare',
  props: {
    tabName: {
      type: String,
      default: '',
    },
    strategy: {
      type: String,
      default: '1',
    },
    isChange: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      startingPrice: '0',
      basicCount: '0',
      editionFee: '0',
    }
  },
  methods: {
    openPreview(obj) {
      this.startingPrice = obj.startingPrice || '0';
      this.basicCount = obj.basicCount || '0';
      this.editionFee = obj.editionFee || '0';
    },
  },
};
</script>

<style lang="scss" scoped>
.start-fare {
  font-size: 12px;
  div {
    margin-bottom: 10px;
  }
}
</style>