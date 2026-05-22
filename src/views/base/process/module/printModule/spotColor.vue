<template>
  <div class="spot-color" v-if="tabName == 'spotColor'">
    <div>
      <el-radio-group :disabled="isChange == '2'" v-model="type">
        <el-radio label="1">专色印价=单色印价*<el-input :readonly="isChange == '2'"  v-model="multiple" placeholder="请填写" style="width: 60px;font-size: 12px"/>倍</el-radio>
        <el-radio label="2">每个专色加调色费<el-input :readonly="isChange == '2'"  v-model="cost" placeholder="请填写" style="width: 60px;font-size: 12px"/>元</el-radio>
      </el-radio-group>
    </div>
  </div>
</template>
<script>
export default {
  name: 'spotColor',
  props: {
    tabName : {
      type: String,
      default: '',
    },
    isChange: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      type: '1',
      multiple: 0,
      cost: 0,
    }
  },
  methods: {
    openPreview(obj) {
      this.type = obj.type || '1';
      this.multiple = obj.multiple || 0;
      this.cost = obj.cost || 0;
    },
  },
}
</script>
<style lang="scss" scoped>
.spot-color {
  font-size: 12px;
  div {
    margin-bottom: 10px;
  }
}
</style>