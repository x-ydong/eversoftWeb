<template>
  <el-dialog title="工单类型选择" :visible.sync="show" :before-close="handleClose">
    <div style="display: flex;flex-wrap: wrap">
      <div class="work-box" v-for="(value, key, index) in workTypes" :key="value">
        <el-radio border v-model="radio1" :label="key">{{ value }}
        </el-radio>
      </div>
    </div>

    <div style="width:100%;display:flex;    justify-content: end;">
      <el-button size="medium" @click="show = false">取消</el-button>
      <el-button size="medium" type="primary" @click="confirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  props: {
    workTypes: {
      type: Array,
      default: []
    },
    showWorkType: {
      type: Boolean,
      required: true
    }
  },
  computed: {
    show: {
      get() {
        return this.showWorkType;
      },
      set(val) {
        this.$emit("update:showWorkType", val);
      }
    }
  },
  data() {
    return {
      radio1: ''
    }
  },
  methods: {

    handleClose() {
      this.show = false;
    },
    confirm() {
      this.$emit('workTypeSelect', { type: this.radio1 })
    }
  }
}
</script>

<style lang="scss" scoped>
.work-box {
  margin-bottom: 10px;
  margin-bottom: 10px;
  width: 100px;
}
</style>