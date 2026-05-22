<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @chooseDialog="handleChooseDialog"
        @selectChange="selectChange"
      />
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.icon"
          @click="handleClick(item.type)"
        >{{ item.text }}</el-button>
        <el-button size="mini" icon="el-icon-user" type="success" @click="splClick()">审批流</el-button>
      </div>
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="true"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @cell_change="handleTableChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
      <OAform ref="OAform" />
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import ChoosePeople from '@/components/ChoosePeople'
import OAform from './OAform.vue'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import bus from '@/utils/bus'
import { iframeLocation } from '@/utils/index.js'
import {
  loanAdd,
  loanEdit,
  loanQueryOne,
  loanQueryAll,
  loanDel
} from '@/api/OA/administeration/BorrowMoney'
import { initData } from '@/api/data'

export default {
  name: 'BorrowMoney',
  components: {
    AdvancedForm,
    OAform,
    ChoosePeople
  },
  data() {
    return {
      searchFormData: {},
      OAformCofiguration: [],
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 200,
        visible: true,
        buttonData: [
          {
            type: 'primary',
            icon: 'el-icon-view',
            handleType: 'review',
            text: '查看',
            status: ['保存', '审核', '完成', '作废']
          },
          {
            type: 'danger',
            icon: 'el-icon-delete',
            handleType: 'invalid',
            text: '作废',
            status: ['审核', '保存']
          }
        ]
      },
      tableData: {},
      // 自定义按钮
      buttonList: [
        {
          col: 'primary',
          type: 'add',
          icon: 'el-icon-plus',
          text: '新增'
        },
        {
          col: 'warning',
          type: 'export',
          icon: 'el-icon-download',
          text: '导出'
        }
      ],
      configurationArr: [],
      buttonData: [],
      reviewData: {},
      emptyColumn: {
        visible: true
      },
      loading: true,
      pager: { current: 1, size: 10 },
      funType: 'search',
      formBts: [
        {
          type: 'text',
          icon: '',
          handleType: 'exit',
          text: '取消'
        },
        {
          type: 'primary',
          icon: '',
          handleType: 'submit',
          text: '提交'
        }
      ]
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    bus.$on('AddOrEdit', this.loanSubmit)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
    bus.$off('AddOrEdit')
  },
  mounted() {
    // 得到configuration后再请求,下拉数据
    // getSelectData(this.configuration)
    // getSelectData(this.OAformCofiguration)
  },
  methods: {
    // 处理弹窗
    handleChooseDialog(val) {},
    // （点击表单搜索按钮）
    doSearch(valid, formData) {
      Object.assign(this.searchFormData, formData)
      this.pager.current = 1
      this.getTableData({ current: 1, size: 10 })
    },
    // 重置表单
    doReset() {
      Object.keys(this.searchFormData).forEach(key => {
        this.searchFormData[key] = ''
      })
      this.pager.current = 1
      this.getTableData(this.pager)
    },
    // 获取table数据
    async getTableData(pager) {
      const params = Object.assign({}, pager, this.searchFormData)
      const res = await loanQueryAll(params)
      if (res.success) {
        this.tableData = res.data
        this.tableData.content.forEach((res, index) => {
          res.sort = index + 1
        })
      }
      this.loading = false
    },
    // 报销申请-自定义布局数据处理
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig('924') // 顶部筛选框
      const mockData2 = findConfig('925') // 表格
      const mockData3 = findConfig('926') // 表单
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData))
      const data2 = JSON.parse(JSON.stringify(mockData2))
      const data3 = JSON.parse(JSON.stringify(mockData3))

      data2.layoutDetailsDtos.push(this.tableOperate)
      data2.layoutDetailsDtos.push(this.emptyColumn)
      this.configuration = data1.layoutDetailsDtos
      this.tableConfiguration = data2.layoutDetailsDtos
      this.configurationArr = [mockData, mockData2]
      this.OAformCofiguration = data3.layoutDetailsDtos
      this.getTableData({})
      getSelectData(this.configuration)
      getSelectData(this.OAformCofiguration)
    },
    splClick() {
      const routeUrl = this.$router.resolve({
        path: '/splform',
        query: {
          flowType: 'IOU'
        }
      })
      window.open(routeUrl.href, '_blank')
    },
    // 下拉框
    async selectChange(val, item) {
      if (item.fieldName === 'depart') {
        const res = await initData('/acl/user', { deptId: val })
        if (res.success) {
          const arr = res.data.content.map(item => {
            return {
              enableLocation: item.enabled,
              key: item.id,
              label: item.username,
              value: item.id
            }
          })
          this.$refs.searchForm.configuration.find(
            item => item.fieldName === 'borrower'
          ).dataSource = arr
          this.$refs.searchForm.configuration.find(
            item => item.fieldName === 'borrower'
          ).dataSourceCopy = arr
        }
      }
    },
    //  修改table单元格
    handleTableChange(val, tableData) {},
    // 新增报销弹窗
    handleClick(val) {
      this.formBts[1].text = '提交'
      switch (val) {
        case 'add':
          this.$layer.iframe({
            content: {
              content: OAform,
              parent: this,
              data: {
                type: 'add',
                configuration: this.OAformCofiguration,
                buttonData: this.formBts
              }
            },
            area: ['500px', '510px'],
            title: '借款申请',
            shade: true,
            shadeClose: false,
            offset: iframeLocation(),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
            backgroundColor: '#fff'
          })
      }
    },
    // 新增/编辑报销单确定
    async loanSubmit(data, type, layerid) {
      console.log(data, 'Borr')
      const params = JSON.parse(JSON.stringify(data))
      if (params.borrowerCopy) {
        params.borrowerId = params.borrowerCopy[0].id
        delete params.borrowerCopy
      }
      if (data.departId) {
        params.departId = data.departId
      } else {
        params.departId = data.depart
      }
      if (type === 'add') {
        const res = await loanAdd(params)
        if (res.success) {
          console.log(layerid, '成功')
          this.getTableData(this.pager)
          this.$layer.close(layerid)
        }
      } else {
        // 编辑
        const thisid = {
          id: data.id
        }
        const res = await loanEdit(thisid)
        if (res.success) {
          this.getTableData(this.pager)
        }
      }
    },
    // 点击table操作按钮
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case 'review':
          this.loanQueryOne(row.id)
          break
        case 'invalid':
          this.handleInvalid(row)
          break
      }
    },
    // click查看按钮拿数据
    async loanQueryOne(id) {
      this.formBts[1].text = '审批'
      const res = await loanQueryOne(id)
      if (res.success) {
        this.$layer.iframe({
          content: {
            content: OAform,
            parent: this,
            data: {
              type: 'edit',
              configuration: this.OAformCofiguration,
              formData: res.data.content,
              buttonData: this.formBts
            }
          },
          area: ['500px', '550px'],
          title: '借款详情',
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: false,
          resize: true,
          backgroundColor: '#fff'
        })
      }
    },
    // 订单作废
    handleInvalid(val) {
      const params = { id: val.id, reason: '' }
      if (val.state === 'DELETED') {
        const h = this.$createElement
        this.$notify({
          title: '警告',
          message: h('i', { style: 'color: teal' }, '此订单已作废!'),
          type: 'warning'
        })
        return
      } else {
        this.$prompt('请输入作废原因', '作废入库单', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
          inputErrorMessage: '请您输入作废的原因',
          type: 'warning'
        })
          .then(async({ value }) => {
            params.reason = value
            const res = await loanDel(params)
            if (res.success) {
              this.$message({
                type: 'success',
                message: `操作成功！`
              })
              this.getTableData(this.pager)
            }
          })
          .catch(() => {})
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  .el-button {
    margin: 10px 15px 10px 0;
  }
}
</style>
