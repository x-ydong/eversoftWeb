<!-- 保养计划 -->
<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm ref="formUp" :configuration="configurationUp" funType="search"
        :configurationArr="configurationArr" @doReset="doReset" @doSearch="doSearch"/>
      <div class="udOperation">
        <div style="display: flex;align-items: baseline;margin-top: 10px;">
          <!-- 设备选择 -->
          <bl-select v-model="query.creatMachId" :options="machines" :props="{ label: 'name', value: 'id' }" clearable
            class="filter-item" filterable placeholder="设备" style="width: 150px;margin-right:10px;" @visible-change="getMachines" />
          <el-button v-permission="['admin', 'upkeep:add']" type="primary" size="mini" @click="add">
            新增
          </el-button>
        </div>
      </div>
    </div>
    <el-table ref="table" :data="tableData.content" style="width: 100%">
      <template v-for="item in tableConfiguration">
        <el-table-column v-if="item.visible" :key="item.fieldName" :prop="item.fieldName" :label="item.label"
          :width="item.width" :show-overflow-tooltip="true" align="center">
          <template slot-scope="scope">
            <!-- 是否提醒 -->
            <span v-if="item.fieldName === 'isRemind'">
              <el-switch v-model="scope.row.isRemind" @change="isRemindChange(scope.row)">
              </el-switch>
            </span>
            <!-- 任务自动生成 -->
            <span v-else-if="item.fieldName === 'isAuto'">
              <el-switch v-model="scope.row.isAuto" @change="isAutoChange(scope.row)">
              </el-switch>
            </span>
            <!-- 状态 -->
            <span v-else-if="item.fieldName === 'enabled'">
              <el-switch v-model="scope.row.enabled" @change="isEnabledChange(scope.row)">
              </el-switch>
            </span>
            <!-- 任务周期 -->
            <span v-else-if="item.fieldName === 'period'">{{ scope.row.number || scope.row.period }}</span>
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>

      <el-table-column align="center" width="160" fixed="right">
        <template slot="header">
          <span>操作</span>
        </template>
        <template slot-scope="scope">
          <el-button icon="el-icon-edit" size="mini" type="primary" @click="edit(scope.row)">
            编辑
          </el-button>
          <!-- <el-button size="mini" type="danger" @click="del(scope.row)">
            作废
          </el-button> -->
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <!--  -->
    <el-pagination :current-page="query.current" :page-sizes="[10, 20, 30, 40, 50, 100]" :page-size="query.size"
      layout="total, prev, pager, next, sizes" :total="total" @size-change="handleSizeChange"
      @current-change="handleCurrentChange" />
  </div>
</template>

<script>
import { planQuery, planRemind, planAuto, onOffState } from '@/api/base/upkeepPlan'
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

      total: 0,
      machines: [],
      // ***********
      tableData: {},
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            status: ["SAVED", "DELETED", "REVIEWED"],
          },
        ],
      },
      configurationUp: [],
      tableConfiguration: [],
      configurationArr: [],
      formData: { states: [] },
      pager: {
        current: 1,
        size: 10,
        enabled:false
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
        title: `${row.machineName}保养计划`,
        end: () => {
          this.$store.commit('SET_DOC_ID', { isAdd: false, docId: '', layoutMiddle: '', layoutDown: "" })
          this.doReset(); // 关闭弹窗的回调
        },
      });
      console.log(row)
    },
    add() {
      if (!this.query.creatMachId) {
        this.$message({
          message: "请先选择设备",
          type: "warning",
        });
        return;
      }
      const machines = this.machines.filter(item => item.id === this.query.creatMachId)
      machines[0].add = true
      console.log(machines)
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: machines[0] }, // props
        },
        resize: true,
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: defaultWindowSize(),
        offset: iframeLocation(900, 650),
        title: `${machines[0] ? machines[0].name : ''}保养计划`,
        end: () => {
          this.$store.commit('SET_DOC_ID', { isAdd: false, docId: '', layoutMiddle: '', layoutDown: "" })
          this.doReset(); // 关闭弹窗的回调
        },
      });
    },

    handleSizeChange(val) {
      const data = this.$refs['formUp'].returnFormData()
      this.query.size = val;
      let query = Object.assign({}, this.query, data)
      this.getTableData(query)
    },

    handleCurrentChange(val) {
      const data = this.$refs['formUp'].returnFormData()
      this.query.current = val;
      let query = Object.assign({}, this.query, data)
      this.getTableData(query)
    },
    // 是否提醒
    async isRemindChange(row) {
      const res = await planRemind(row.id)
      if (res.success) {
        this.$message.success('更新成功')
      }
    },
    // 任务自动生成
    async isAutoChange(row) {
      const res = await planAuto(row.id)
      if (res.success) {
        this.$message.success('更新成功')
      }
    },
    async isEnabledChange(row) {
      const res = await onOffState(row.id)
      if (res.success) {
        this.$message.success('更新成功')
      }
    },

    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData);
      planQuery(params).then(res => {
        this.tableData = res.data
        this.total = res.data.totalElements
      })
    },

    // 查询所有设备
    getMachines() {
      queryAll().then((res) => {
        if (res.success) {
          this.machines = res.data.content.filter((item) => item.enabled);
        }
      });
    },
    // ----
    tableBtnClick() { },
    rowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case 'isRemind':
          this.isRemindChange(row)
          break;
        case 'isAuto':
          this.isAutoChange(row)
          break;
        case 'enabled':
          this.isEnabledChange(row)
          break;
      }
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
      // this.pager = 1;
      this.getTableData(this.pager);
    },
    hanleLayoutData() {
      let configurationUp = findConfig("1000");
      let tableConfiguration = findConfig("1001");
      let configurationUpCopy = JSON.parse(JSON.stringify(configurationUp))
      let tableConfigurationCopy = JSON.parse(JSON.stringify(tableConfiguration))
      // tableConfigurationCopy.layoutDetailsDtos.push(this.tableOperate)

      this.configurationUp = configurationUpCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigurationCopy.layoutDetailsDtos
      console.log(this.tableConfiguration)

      this.configurationArr = [configurationUp, tableConfiguration]
      this.getTableData(this.pager);
      getSelectData(this.configurationUp);
    }
  }
}
</script>
