<template>
  <div class="thousand-print" v-if="tabName == 'thousandPrint'">
    <div v-for="(item, index) in processGradients" :key="index">
      <span>当印数为: {{item.beginPrintCount}}-<el-input @change="changeEndNum(item)" :readonly="isChange == '2'"  v-model="item.endPrintCount" placeholder="请填写" style="width: 60px;font-size: 12px" />   </span>
      <span>
        {{strategy == '1' ? '千印价' : strategy == '2' ? '印张价' : '平方价'}}
        =<el-input :readonly="isChange == '2'"  v-model="item.price" placeholder="请填写" style="width: 60px;font-size: 12px" />元</span>
      <svg-icon v-show="index < 1 && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addThousand"/>
      <svg-icon v-show="index > 0 && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deleteThousand(item)"/>
    </div>
    <div v-if="strategy == '1'">
      <span>当千印数不足<el-input :readonly="isChange == '2'"  v-model="thousandNum" placeholder="请填写" style="width: 60px;font-size: 12px" />按   1   千印计算</span>
    </div>
  </div>
</template>
<script>
export default {
  name: 'thousandPrint',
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
      thousandNum: 0,
      processGradients: [
        {
          beginPrintCount: 0,
          endPrintCount: 0,
          price: 0,
        }
      ],
      gradientIds: [],
    }
  },
  methods: {
    // 设置起始价  对梯度设置的初始值影响
    initStartPrintNum(val) {
      this.$nextTick(() => {
        this.processGradients[0].beginPrintCount = val;
      })
    },
    // 打开预览初始化
    openPreview(obj) {
      this.thousandNum = obj.thousandNum || 0;
      this.processGradients = obj.processGradients || [
        {
          beginPrintCount: 0,
          endPrintCount: 0,
          price: 0,
        }
      ];
    },
    // 判断输入的结束印数是否比起始印数大
    changeEndNum(item) {
      if (Number(item.endPrintCount) <= Number(item.beginPrintCount)) {
        this.$message.warning('结束印数要比起始印数大，请重新输入!');
        item.endPrintCount = 0;
      }
    },
    addThousand() {
      let index = this.processGradients.length;
      if (this.processGradients[index-1].endPrintCount == '') {
        this.$message.warning("请填写印数!");
        return;
      }
      this.processGradients.push({
        beginPrintCount: Number(this.processGradients[index-1].endPrintCount) + 1,
        endPrintCount: 0,
        price: 0,
      });
    },
    deleteThousand(row) {
      let length = this.processGradients.length;
      if (row.id) {
        this.gradientIds.push(this.processGradients[length - 1].id)
      }
      this.processGradients.splice(length - 1, 1);
    },
  },
}
</script>
<style lang="scss" scoped>
.thousand-print {
  font-size: 12px;
  div {
    margin-bottom: 10px;
  }
  .card-panel-icon {
    font-size: 16px;
  }
  .card-panel-icon-delete {
    font-size: 18px;
  }
}
</style>