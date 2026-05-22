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
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import ChoosePeople from '@/components/ChoosePeople'
import OAform from '../Overtime/OAform.vue'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import bus from '@/utils/bus'
import { iframeLocation } from '@/utils/index.js'
import {
  conferenceAdd,
  conferenceEdit,
  conferenceQueryOne,
  conferenceQueryAll,
  conferenceDel
} from '@/api/OA/administeration/conference'

export default {
  name: 'Conference',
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
        },
        {
          type: 'warning',
          icon: '',
          handleType: 'save',
          text: '归档'
        }
      ]
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    bus.$on('AddOrEdit', this.conferenceSubmit)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
    bus.$off('AddOrEdit')
    bus.$off('indexReceive')
  },
  mounted() {
    // 得到configuration后再请求,下拉数据
    // getSelectData(this.configuration)
    // getSelectData(this.OAformCofiguration)
  },
  methods: {
    // 处理弹窗
    handleChooseDialog(val) {
    },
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
      const res = await conferenceQueryAll(params)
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
      const mockData = findConfig('918')// 顶部筛选框
      const mockData2 = findConfig('919')// 表格
      const mockData3 = findConfig('920')// 表单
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
    selectionChange(val) {
    },
    //  修改table单元格
    handleTableChange(val, tableData) {
    },
    // 新增报销弹窗
    handleClick(val) {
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
            area: ['500px', '620px'],
            title: '会议记录新增',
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
    async conferenceSubmit(data, type) {
      console.log(data, type, 'ces')
      const params = JSON.parse(JSON.stringify(data))
      if (params.attendeeCopy) {
        var attid = []
        params.attendeeCopy.forEach(res => {
          attid.push(res.id)
        })
        params.attendeeId = attid
        delete params.attendeeCopy
      }
      if (params.attendeeId) {
        params.attendeeId = params.attendeeId.split(',')
      }
      if (data.departId) {
        params.departId = data.departId
      } else {
        params.departId = data.depart
      }
      if (params.hostCopy) {
        params.hostId = params.hostCopy[0].id
        delete params.hostCopy
      }
      if (params.peopleOnLeaveCopy) {
        var ids = []
        params.peopleOnLeaveCopy.forEach(res => {
          ids.push(res.id)
        })
        params.peopleOnLeaveId = ids
        delete params.peopleOnLeaveCopy
      }
      delete params.applicant
      if (type === 'add') {
        const res = await conferenceAdd(params)
        if (res.success) {
          this.getTableData(this.pager)
        }
      } else if (type === 'save') { // 存档

      } else { // 编辑保存
        const res = await conferenceEdit(params)
        if (res.success) {
          this.getTableData(this.pager)
        }
      }
    },
    // 点击table操作按钮
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case 'review':
          this.conferenceQueryOne(row.id)
          break
        case 'invalid':
          this.handleInvalid(row)
          break
      }
    },
    // click查看按钮拿数据
    async conferenceQueryOne(id) {
      const res = await conferenceQueryOne(id)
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
          area: ['500px', '620px'],
          title: '会议记录详情',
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
            const res = await conferenceDel(params)
            if (res.success) {
              this.$message({
                type: 'success',
                message: `操作成功！`
              })
              this.getTableData(this.pager)
            }
          })
          .catch(() => {
          })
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
