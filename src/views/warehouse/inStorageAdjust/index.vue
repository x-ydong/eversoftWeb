<template>
  <div class="app-container">
    <AdvancedForm :configuration="configuration" @doSearch="doSearch" @doReset="doReset"
      :configurationArr="configurationArr" funType="search" ref="formUpper" />

    <div class="buttons">
      <el-button style="margin: 5px 5px 5px 0" v-for="(item, index) in buttonList" :key="index" :type="item.col"
        size="mini" :icon="item.type == 'add' ? 'el-icon-plus' : ''" @click="handleClick(item.type)">{{ item.text }}
      </el-button>
    </div>

    <AdvancedForm :configuration="tableConfiguration" funType="search" :table-data="tableData" :pager="pager"
      @tableBtnClick="tableBtnClick" @queryTableData="adjustmentQuery" />
  </div>
</template>

<script>
import {
  findConfig,
  numberToUpper,
  getSelectData
} from '@/utils/configuration.js'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import AdvancedForm from '@/components/AdvancedForm'
import AddEditReview from './AddEditReview'
import { adjustmentQuery, adjustmentInvalid } from '@/api/warehouse/adjustment'
export default {
  name: 'InStorageAdjust',
  components: {
    AdvancedForm
  },
  data() {
    return {
      formData: {},
      configuration: [],
      configurationArr: [],
      tableConfiguration: [],
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增"
        },
      ],
      pager: {
        current: 1,
        size: 10,
      },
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
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "FINISHED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
          },
        ],
      },
      tableData: {}
    }
  },
  mounted() {
    this.hanleLayoutData()
    getSelectData(this.configuration)
    this.$refs["formUpper"].copyFromData({ states: ["SAVED"] });
    this.adjustmentQuery(this.pager)
  },
  methods: {
    handleClick(type) {
      if (type === 'add') {
        let query = {id: null};
        if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'InStorageAdjustReceipt')){
          this.$message.warning('单据已经打开!')
        }else{
          this.$router.push({name:'InStorageAdjustReceipt', query})
        }
        // this.$layer.iframe({
        //   content: {
        //     content: AddEditReview,
        //     parent: this,
        //     data: {
        //       reviewDataEdit: this.reviewData
        //     }
        //   },
        //   area: defaultWindowSize(),
        //   title: '新增入库单调整',
        //   shade: true,
        //   shadeClose: false,
        //   offset: iframeLocation(),
        //   maxmin: true,
        //   resize: true,
        //   backgroundColor: '#eee'
        // })
      }
    },
    doReset() {
      this.adjustmentQuery(this.pager);
    },
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.adjustmentQuery(this.pager);
    },
    // tableBtnClick（点击table操作按钮）
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case 'invalid':
          // 作废
          this.adjustmentInvalid(row.id)
          break
        case 'review':
          // 打开查看出库单dialog
          this.showOutstorageShell(row)
          break;
      }
    },
    showOutstorageShell(row) {
      let query = {id: row.id};
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'InStorageAdjustReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'InStorageAdjustReceipt', query})
      }
      // console.log('ro11111111w',row)
      // this.addEditReview('入库单调整查看', {
      //   pageType: 'review',
      //   id: row.id,
      //   state: row.state,
      //   titleName: row.outStorageStyle
      // })
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: params
        },
        area: defaultWindowSize(),
        title: title,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        backgroundColor: '#eee',
        cancel: () => {
          // 取消，右上角x关闭按钮回调
          this.adjustmentQuery(this.pager)
        }
      })
    },
    hanleLayoutData() {
      // console.log(
      //   '调整管理上部50', findConfig('50'),
      //   '调整管理下部51', findConfig('51'),
      //   '新建调整界面上部52', findConfig('52'),
      //   '新建调整界面中部53', findConfig('53'),
      //   '新建调整界面下部54 ', findConfig('54')
      // )
      const formDataUpperConfig = findConfig('50')
      const formDataDownConfig = findConfig('51')

      let formDataUpperConfigCopy = JSON.parse(JSON.stringify(formDataUpperConfig))
      let formDataDownConfigCopy = JSON.parse(JSON.stringify(formDataDownConfig))
      formDataDownConfigCopy.layoutDetailsDtos.push(this.tableOperate)

      this.configuration = formDataUpperConfigCopy.layoutDetailsDtos
      this.tableConfiguration = formDataDownConfigCopy.layoutDetailsDtos
      // 编辑栏
      this.configurationArr = [formDataUpperConfig, formDataDownConfig];
    },
    // network
    async adjustmentQuery(params) {
      const param = Object.assign({}, params, this.formData);
      const res = await adjustmentQuery(param)
      if (res.success) {
        this.tableData = res.data
      }
    },
    async adjustmentInvalid(id) {
      const res = await adjustmentInvalid(id)
      if (res.success) {
        const param = Object.assign({}, this.pager, this.formData);
        this.adjustmentQuery(param)
      }
    },
    async adjustmentDetail(id) {

    }
  }
};
</script>

<style lang="scss" scoped>
</style>