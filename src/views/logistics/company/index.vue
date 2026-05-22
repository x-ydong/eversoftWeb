<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
      />
      <div class="buttons">
        <el-button
          style="margin: 5px"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          :icon="item.icon"
          size="mini"
          @click="handleClick(item.type)"
        >{{ item.text }}</el-button>
      </div>
      <AdvancedForm
        v-loading="loading"
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager.sync="pager"
        fun-type="search"
        @queryTableData="getTableData"
        @switchChange="handleSwitchChange"
      ></AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm"
import { defaultWindowSize, iframeLocation } from "@/utils/index.js"
import { findConfig, getSelectData } from "@/utils/configuration.js"
import * as companyApi from "@/api/logistics/company.js"
import AddEditReview from "./AddEditReview"
import bus from "@/utils/bus"
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED"],
          }
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          icon: "el-icon-plus"
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on("refresh", this.hanleLayoutData)
    bus.$on("refreshTableData", this.getTableData)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh")
    bus.$off("refreshTableData")
  },
  mounted() {
    //得到configuration后再请求
    getSelectData(this.configuration)
  },
  methods: {
    /**
     * switch按钮事件
     */
    handleSwitchChange(val, index){
      //console.log("handleSwitchChange",val, this.tableData.content[index])
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm('此操作将 "' + flag + '" ' + this.tableData.content[index].name + ', 是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        companyApi
        .logisticsSave(this.tableData.content[index])
        .then(res => {
          if (res.success) {
            this.showMessage("成功", "成功", "success");
          }else{
            this.tableData.content[index].enabled = !val
          }
        })
        .catch(() => {this.tableData.content[index].enabled = !val});
        // crudCustomer.edit(data).then(() => {
        //   this.crud.notify(flag + '成功', 'success')
        // }).catch(err => {
        //   data.enabled = !data.enabled
        //   console.log(err.data.message)
        // })
      }).catch(() => {
        this.tableData.content[index].enabled = !val;
      })
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData
      this.pager.current = 1
      this.getTableData(this.pager)
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1
      this.getTableData(this.pager)
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 查看
      if (handleType == "review") {
        this.handleReview(row)
        return
      }
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row)
        return
      }
    },
    /**
     * 单据单查看
     */
    handleReview(row) {
      this.addEditReview("查看物流公司", {
        pageType: "review",
        dataId: row.id,
        state: row.state,
      })
    },
    /**
     * 单据驳回
     */
    handleDelete(row) {
      this.$prompt("请输入删除原因", "删除单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入删除原因",
      })
        .then(({ value }) => {
          const params = { id: row.id }
          companyApi
            .logisticsDelete(params)
            .then((res) => {
              if (res.success) {
                this.showMessage("成功", "删除成功", "success")
                this.getTableData(this.pager)
              }
            })
            .catch(() => {})
        })
        .catch(() => {})
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (pager) {
        pager = this.pager
      }
      let params = Object.assign({}, pager, this.formData)
      companyApi
        .logisticsQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data
          }
          this.loading = false;
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig = findConfig("751")
      // 获取查询表格配置数据
      let tableConfig = findConfig("752")
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData(this.pager)
    },
    /**
     *新增销售订单弹窗
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addEditReview("新建物流公司", {
            pageType: "add",
            dataId: null,
            tate: "",
          })
          return
      }
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: params,
        },
        area: defaultWindowSize(),
        offset: iframeLocation(),
        title: title,
        shade: true,
        shadeClose: false,
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
        cancel: () => {
          //关闭事件
          this.getTableData(this.pager)
        },
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
