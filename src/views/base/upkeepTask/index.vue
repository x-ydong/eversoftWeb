<!-- 保养任务 -->
<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm :configuration="configurationUp" :statusShowBtn="true" funType="search"
        :configurationArr="configurationArr" @doSearch="doSearch" @doReset="doReset" />

      <div class="udOperation">
        <div  style="display: flex;align-items: baseline;margin-top: 10px;">
          <!-- 设备选择 -->
          <bl-select v-model="query.creatMachId" :options="machines" :props="{ label: 'name', value: 'id' }" clearable
            class="filter-item" filterable placeholder="设备" style="width: 150px;margin-right:10px;" @visible-change="getMachines" />
          <el-button v-permission="['admin', 'upkeepPlan:add']" type="primary" size="mini" @click="add">
            新增
          </el-button>
        </div>
      </div>
    </div>
    <AdvancedForm :configuration="tableConfiguration" :tableData="tableData" :pager="pager" :statusShowBtn="true"
      funType="search" @queryTableData="getTableData" @tableBtnClick="tableBtnClick" @row_change="rowChange" />

  </div>
</template>

<script>
import { EnumToArray } from "@/utils/common-function";
import crudmr from "@/api/base/machineUpKeep";
import { planQuery, planRemind,taskDel } from '@/api/base/upkeepTask'
import { queryAll } from "@/api/base/machine";
import DateRangePicker from "@/components/DateRangePicker";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js"; // 弹框的大小
import form from "./module/form"; // 新建维修单页面

import bus from "@/utils/bus";
import AdvancedForm from "@/components/AdvancedForm";
import {
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper,
} from "@/utils/configuration.js";
const defaultQuery = {
  // blurry: "",
  gmtCreate: "",
  sort: ["id,desc"],
  current: 1,
  size: 10,
};
export default {
  name: 'upkeepPlan',
  components: {
    DateRangePicker, AdvancedForm
  },
  data() {
    return {
      query: {
        sort: ["id,desc"],
        current: 1,
        size: 10,
      },
      machines: [],
      //-------------------
      formData: { states: ['SAVED','REVIEWED'] },
      pager: {
        current: 1,
        size: 10,
      },
      configurationArr: [],
      configurationUp: [],
      tableConfiguration: [],
      tableData: {},
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 250,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            status: ["SAVED", "DELETED", "REVIEWED",'FINISHED'],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "del",
            text: "作废",
            status: ["SAVED",  "REVIEWED"],
          },
        ],
      },
    }
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("refreshTableData");
    this.$store.commit('SET_DOC_ID', { isAdd: false, docId: '', layoutMiddle: '', layoutDown: "" })
  },
  mounted() {
    this.getMachines();

  },
  methods: {
    add() {
      if (!this.query.creatMachId) {
        this.$message({
          message: "请先选择设备",
          type: "warning",
        });
        return;
      }
      const machines = this.machines.filter(item => item.id === this.query.creatMachId)
      // let machines =[{a:1}]
      machines[0].add = true
      // console.log(machines)${machines[0] ? machines[0].name : ''}
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: machines[0] }, // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: defaultWindowSize(),
        offset: iframeLocation(900, 650),
        title: `${machines[0] ? machines[0].name : ''}保养任务`,
        end: () => {
          this.getTableData(this.pager) // 关闭弹窗的回调
          this.$store.commit('SET_DOC_ID', { isAdd: false, docId: '', layoutMiddle: '', layoutDown: "" })
        },
      });
    },
    async del(row){
      try{
        const res = await taskDel(row.id)
        if(res.success){
          this.$message({
            message: '作废成功',
            type: 'success'
          });
        this.getTableData(this.pager);
        }
      }catch(e){

      }
    },
    edit(row) {
      row.add = false
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: row }, // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: defaultWindowSize(),
        offset: iframeLocation(900, 650),
        title: `${row.machineName}保养任务`,
        end: () => {
          this.getTableData(this.pager); // 关闭弹窗的回调
          this.$store.commit('SET_DOC_ID', { isAdd: false, docId: '', layoutMiddle: '', layoutDown: "" })
        },
      });
      // console.log(row)
    },

    // 查询所有设备
    getMachines() {
      queryAll().then((res) => {
        if (res.success) {
          this.machines = res.data.content.filter((item) => item.enabled);
        }
      });
    },
    //
    tableBtnClick(row, handleType) {
      if (handleType == 'review') {
        this.edit(row)
      }
      if(handleType == 'del'){
        this.del(row)
      }
    },
    async rowChange(row, fieldName, index, tableData) {
      if (fieldName === 'isRemind') { // 是否提醒
        const res = await planRemind(row.id)
        if (res.success) {
          this.$message.success('更新成功')
        }
      }
    },
    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData);
      planQuery(params).then(res => {
        this.tableData = res.data
      })
    },
    doSearch(valid, formData) {
      const res = this.machines.filter(item => item.id == formData.machineName)
      if (res.length) {
        formData.machineName = res[0].name
      }
      this.formData = formData;
      // this.pager.current = 1;
      this.getTableData(this.pager);
    },
    doReset() {
      this.pager = 1;
      this.getTableData(this.pager);
    },
    hanleLayoutData() {
      let configurationUp = findConfig("1010");
      let tableConfiguration = findConfig("1011");

      let configurationUpCopy = JSON.parse(JSON.stringify(configurationUp))
      let tableConfigurationCopy = JSON.parse(JSON.stringify(tableConfiguration))

      tableConfigurationCopy.layoutDetailsDtos.push(this.tableOperate)
      this.tableConfiguration = tableConfigurationCopy.layoutDetailsDtos
      this.configurationUp = configurationUpCopy.layoutDetailsDtos

      this.configurationArr = [configurationUp, tableConfiguration]
      this.getTableData(this.pager);
      getSelectData(this.configurationUp);
    }
  }
}
</script>
