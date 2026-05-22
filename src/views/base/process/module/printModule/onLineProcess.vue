<template>
  <div class="on-line-process" v-if="tabName == 'onLineProcess'">
    <div v-for="(item, index) in processOnlines" :key="index">
      <span style="margin-right: 5px">联机工艺为 
        <el-select
          :disabled="isChange == '2'"
          v-model="item.workmanship"
          clearable
          placeholder="请选择"
          style="width: 60px;font-size: 12px"
          @visible-change="getProcessList"
          @clear="clearWorkManShip(item)"
        >
          <el-option
            v-for="option in processList"
            :key="option.key"
            :value="option.value"
            :label="option.label"
            @click.native="proLabelClick(index, option.label)"
          />
        </el-select></span>
      <span>{{ strategy == '1' ? '千印价' : strategy == '2' ? '印张价' : '平方价'}}另加<el-input :readonly="isChange == '2'"  v-model="item.price" placeholder="请填写" style="width: 60px;font-size: 12px" />元</span>
      <svg-icon v-show="index < 1 && isChange != '2'" icon-class="add" class-name="card-panel-icon" @click="addProcess"/>
      <svg-icon v-show="index > 0 && isChange != '2'" icon-class="delete" class-name="card-panel-icon-delete" @click="deleteProcess(item, index)"/>
    </div>
  </div>
</template>
<script>
import crudProces from "@/api/base/process";
export default {
  name: 'onLineProcess',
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
      processOnlines: [
        {
          workmanshipName: '',
          workmanship: '',
          price: 0,
        }
      ],
      processList: [],
      onlineIds: [],
    }
  },
  methods: {
    // 预览打开初始化
    openPreview(obj) {
      this.getProcessList();
      this.processOnlines = obj.processOnlines || [
        {
          workmanshipName: '',
          workmanship: '',
          price: 0,
        }
      ];
    },
    // 清除选项
    clearWorkManShip(item) {
      this.$set(item, 'workmanshipName', '');
    },
    // 获取工艺信息
    async getProcessList() {
      const res = await crudProces.getProcess();
      if (res.success) {
        this.processList = res.data.content;
      }
    },
    // 选择工艺后保存名称
    proLabelClick(index, name) {
      this.processOnlines[index].workmanshipName = name;
    },
    addProcess() {
      this.processOnlines.push({
        workmanshipName: '',
        workmanship: '',
        price: 0,
      });
    },
    deleteProcess(row, index) {
      if (row.id) {
        this.onlineIds.push(row.id)
      }
      this.processOnlines.splice(index, 1);
    },
  },
}
</script>
<style lang="scss" scoped>
.on-line-process {
  font-size: 12px;
  .card-panel-icon {
    font-size: 16px;
  }
  .card-panel-icon-delete {
    font-size: 18px;
  }
  div {
    margin-bottom: 10px;
  }
}
</style>