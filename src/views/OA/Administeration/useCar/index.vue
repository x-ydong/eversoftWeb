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
  useCarAdd,
  useCarEdit,
  useCarQueryOne,
  useCarQueryAll,
  useCarDel
} from '@/api/OA/administeration/useCar'

export default {
  name: 'UseCar',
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
    bus.$on('AddOrEdit', this.Submit)
    bus.$on('indexReceive', this.receivePeople)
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
    receivePeople(val) {
      this.$refs.searchForm.headFormData[val.fieldName] = val.data[0].name
      this.searchFormData.applicantId = val.data[0].id
      this.pager.current = 1
      this.getTableData({ current: 1, size: 10 })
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
      const res = await useCarQueryAll(params)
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
      const mockData = findConfig('942')// 顶部筛选框
      const mockData2 = findConfig('943')// 表格
      const mockData3 = findConfig('944')// 表单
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
      this.OAformCofiguration.forEach(item => {
        if (item.fieldName === 'province') {
          item.dataSource = [
            { label: '京', value: '京', key: '京' },
            { label: '津', value: '津', key: '津' },
            { label: '沪', value: '沪', key: '沪' },
            { label: '渝', value: '渝', key: '渝' },
            { label: '桂', value: '桂', key: '桂' },
            { label: '蒙', value: '蒙', key: '蒙' },
            { label: '新', value: '新', key: '新' },
            { label: '宁', value: '宁', key: '宁' },
            { label: '藏', value: '藏', key: '藏' },
            { label: '冀', value: '冀', key: '冀' },
            { label: '豫', value: '豫', key: '豫' },
            { label: '云', value: '云', key: '云' },
            { label: '辽', value: '辽', key: '辽' },
            { label: '黑', value: '黑', key: '黑' },
            { label: '湘', value: '湘', key: '湘' },
            { label: '皖', value: '皖', key: '皖' },
            { label: '鲁', value: '鲁', key: '鲁' },
            { label: '苏', value: '苏', key: '苏' },
            { label: '浙', value: '浙', key: '浙' },
            { label: '赣', value: '赣', key: '赣' },
            { label: '鄂', value: '鄂', key: '鄂' },
            { label: '甘', value: '甘', key: '甘' },
            { label: '晋', value: '晋', key: '晋' },
            { label: '陕', value: '陕', key: '陕' },
            { label: '吉', value: '吉', key: '吉' },
            { label: '闽', value: '闽', key: '闽' },
            { label: '贵', value: '贵', key: '贵' },
            { label: '粤', value: '粤', key: '粤' },
            { label: '青', value: '青', key: '青' },
            { label: '川', value: '川', key: '川' },
            { label: '琼', value: '琼', key: '琼' }
          ]
        } else if (item.fieldName === 'areaCode') {
          item.dataSource = [
            { label: 'A', value: 'A', key: 'A' },
            { label: 'B', value: 'B', key: 'B' },
            { label: 'C', value: 'C', key: 'C' },
            { label: 'D', value: 'D', key: 'D' },
            { label: 'E', value: 'E', key: 'E' },
            { label: 'F', value: 'F', key: 'F' },
            { label: 'G', value: 'G', key: 'G' },
            { label: 'H', value: 'H', key: 'H' },
            { label: 'I', value: 'I', key: 'I' },
            { label: 'J', value: 'J', key: 'J' },
            { label: 'K', value: 'K', key: 'K' },
            { label: 'L', value: 'L', key: 'L' },
            { label: 'M', value: 'M', key: 'M' },
            { label: 'N', value: 'N', key: 'N' },
            { label: 'O', value: 'O', key: 'O' },
            { label: 'P', value: 'P', key: 'P' },
            { label: 'Q', value: 'Q', key: 'Q' },
            { label: 'R', value: 'R', key: 'R' },
            { label: 'S', value: 'S', key: 'S' },
            { label: 'T', value: 'T', key: 'T' },
            { label: 'U', value: 'U', key: 'U' },
            { label: 'V', value: 'V', key: 'V' },
            { label: 'W', value: 'W', key: 'W' },
            { label: 'X', value: 'X', key: 'X' },
            { label: 'Y', value: 'Y', key: 'Y' },
            { label: 'Z', value: 'Z', key: 'Z' }
          ]
        } else if (item.fieldName == 'carCode') {
          item.validateRules.push(
            {
              validator: (rule, value, callback) => {
                if (value.length > 6 || value.length < 4) {
                  callback(new Error('请输入正确车牌号'))
                } else {
                  callback()
                }
              },
              trigger: 'blur'
            }
          )
        }
      })
      console.log(this.OAformCofiguration, '布局')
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
            area: ['500px', '550px'],
            title: '用车登记新增',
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
    async Submit(data, type) {
      console.log(data, 9)
      const params = JSON.parse(JSON.stringify(data))
      if (params.receiverCopy) {
        params.receiverId = params.receiverCopy[0].id
      }
      if (data.departId) {
        params.departId = data.departId
      } else {
        params.departId = data.depart
      }
      delete params.useCarPeople
      delete params.useCarPeopleCopy
      if (type === 'add') {
        const res = await useCarAdd(params)
        if (res.success) {
          this.getTableData(this.pager)
        }
      } else { // 编辑
        const res = await useCarEdit(params)
        if (res.success) {
          this.getTableData(this.pager)
        }
      }
    },
    // 点击table操作按钮
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case 'review':
          this.useCarQueryOne(row.id)
          break
        case 'invalid':
          this.handleInvalid(row)
          break
      }
    },
    // click查看按钮拿数据
    async useCarQueryOne(id) {
      const res = await useCarQueryOne(id)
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
          title: '用车登记详情',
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
            const res = await useCarDel(params)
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
