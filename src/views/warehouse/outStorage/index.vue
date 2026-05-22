<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="formUpper"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @doSearch="doSearch"
        @doReset="doReset"
        @inputChange2="inputChange"
      />
      <div class="buttons">
        <el-dropdown placement="bottom-start" @command="handleCommand">
          <el-button
            v-permission="[
              'admin',
              'outStorage:otherAdd',
              'outStorage:prodAdd',
              'outStorage:transVoucheAdd',
              'outStorage:saleAdd',
              'outStorage:backOutAdd',
              'outStorage:deficitAdd',
              'outStorage:outAdd',
              'outStorage:sfgAdd',
              'outStorage:accAdd',
              'outStorage:trayAdd',
            ]"
            type="primary"
            size="mini"
          >
            新增
            <i class="el-icon-arrow-down el-icon--right" />
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="(item, index) in headButtonList"
              :key="index"
              :command="item"
            >{{ item.label }}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        :status-show-btn="true"
        :loading="loading"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import {
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper
} from '@/utils/configuration.js'
import {
  buttonDataPermission,
  isAdmin,
  _filterBtnPermission
} from '@/utils/permission'
import * as outStorageApi from '@/api/warehouse/outStorage'
import AddEditReview from './AddEditReview'
import BindCard from './bindCard'
import bus from '@/utils/bus'
export default {
  name: 'Order',
  components: {
    AdvancedForm,
    AddEditReview,
    BindCard
  },
  data() {
    return {
      layerid: '',
      formData: { states: ['SAVED'] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 180,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          // {
          //   type: 'primary',
          //   icon: 'el-icon-view',
          //   handleType: 'bind',
          //   text: '绑定工位卡',
          //   status: ['SAVED', 'DELETED', 'REVIEWED']
          // },
          {
            type: 'primary',
            icon: 'el-icon-view',
            handleType: 'review',
            text: '查看',
            status: ['SAVED', 'DELETED', 'REVIEWED']
          },
          {
            type: 'danger',
            icon: 'el-icon-delete',
            handleType: 'invalid',
            text: '作废',
            status: ['SAVED'],
            btnPermission: [
              'outStorage:otherDel',
              'outStorage:outDel',
              'outStorage:prodDel',
              'outStorage:saleDel',
              'outStorage:transVoucheDel',
              'outStorage:backOutDel',
              'outStorage:deficitDel',
              'outStorage:sfgDel',
              'outStorage:accDel',
              'outStorage:trayDel'
            ]
          }
        ]
      },
      emptyColumn: {
        visible: true
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10
      },
      // 自定义按钮
      buttonList: [
        {
          col: 'primary',
          type: 'dialog',
          text: '新增',
          btnPermissionSingle: 'outStorage:add'
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      headButtonList: [
        {
          index: 1,
          title: '生产领料',
          label: '生产领料出库',
          btnPermissionSingle: 'outStorage:prodAdd'
        },
        {
          index: 2,
          title: '销售',
          label: '销售出库',
          btnPermissionSingle: 'outStorage:saleAdd'
        },
        {
          index: 3,
          title: '调拨',
          label: '调拨出库',
          btnPermissionSingle: 'outStorage:transVoucheAdd'
        },
        {
          index: 4,
          title: '采退',
          label: '采退出库',
          btnPermissionSingle: 'outStorage:backOutAdd'
        },
        {
          index: 5,
          title: '盘亏',
          label: '盘亏出库',
          btnPermissionSingle: 'outStorage:deficitAdd'
        },
        {
          index: 6,
          title: '外协领料',
          label: '外协领料出库',
          btnPermissionSingle: 'outStorage:outAdd'
        },
        {
          index: 7,
          title: '其他',
          label: '其他出库',
          btnPermissionSingle: 'outStorage:otherAdd'
        },
        {
          index: 8,
          title: '半成品',
          label: '半成品出库',
          btnPermissionSingle: 'outStorage:sfgAdd'
        },
        {
          index: 9,
          title: '辅料',
          label: '辅料出库',
          btnPermissionSingle: 'outStorage:accAdd'
        },
        {
          index: 10,
          title: '托管领料',
          label: '托管领料出库',
          btnPermissionSingle: 'outStorage:trayAdd'
        }
      ],
      loading:false
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    bus.$on('refreshTableData', this.getTableData)
    this.headButtonList = buttonDataPermission(
      this.headButtonList,
      'btnPermissionSingle'
    )
  },
  destroyed() {
    bus.$off('refresh')
    bus.$off('refreshTableData')
  },
  mounted() {
    // 得到configuration后再请求
    // getSelectData(this.configuration)
    this.$refs['formUpper'].copyFromData({ states: ['SAVED'] })
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      // console.log(valid, formData)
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
      switch (handleType) {
        case 'invalid':
          // 作废
          this.invalidTables(row)
          break
        case 'review':
          // 打开查看出库单dialog
          this.showOutstorageShell(row)
          break
        case 'bind':
          // 绑定工位卡
          this.bindCardId(row)
      }
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      this.loading = true
      const params = Object.assign({}, pager, this.formData)
      outStorageApi
        .outStorageQueryList(params)
        .then((res) => {
          if (res.success) {
            if (!isAdmin()) {
              res.data.content.forEach((item) => {
                switch (item.outStorageStyle) {
                  case '其他':
                    item.btnPermission = _filterBtnPermission(
                      'outStorage:otherDel'
                    )
                    break
                  case '生产领料':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:prodDel')
                    break
                  case '销售':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:saleDel')
                    break
                  case '调拨':
                    item.btnPermission = _filterBtnPermission(
                      'outStorage:transVoucheDel'
                    )
                    break
                  case '采退':
                    item.btnPermission = _filterBtnPermission(
                      'outStorage:backOutDel'
                    )
                    break
                  case '盘亏':
                    item.btnPermission = _filterBtnPermission(
                      'outStorage:deficitDel'
                    )
                    break
                  case '外协领料':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:outDel')
                    break
                  case '半成品':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:sfgDel')
                    break
                  case '辅料':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:accDel')
                    break
                  case '托管领料':
                    item.btnPermission =
                      _filterBtnPermission('outStorage:trayDel')
                    break
                }
              })
            } else {
              delete this.tableOperate.buttonData[1].btnPermission
            }
            this.tableData = res.data
            this.loading = false
          }else{
            this.loading = false
          }
        })
        .catch(() => {
          this.loading = false
        })
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig('833')
      const mockData2 = findConfig('834')
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData))
      const data2 = JSON.parse(JSON.stringify(mockData2))
      // 操作按钮添加
      data2.layoutDetailsDtos.push(this.emptyColumn)
      data2.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = data1.layoutDetailsDtos
      this.tableConfiguration = data2.layoutDetailsDtos
      this.configurationArr = [mockData, mockData2]
      this.getTableData(this.pager)
      getSelectData(this.configuration)
      this.$nextTick(()=>{
        this.$refs.formUpper.$refs.blurryInput[0].focus()
      })
    },
    /**
     *新增出库事件，弹出dialog
     */
    handleCommand(row) {
      this.addEditReview({titleName:row.title,id:null})
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'OutStorageReceipt'
      );
      if(route){
        if (route.title.indexOf('编辑') !== -1) {
          this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name: "OutStorageReceipt", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "OutStorageReceipt", query });
            });
        }
      } else {
        this.$router.push({name:'OutStorageReceipt',query})
      }
    },
    /**
     * 查看出库单事件，弹出dialog
     */
    showOutstorageShell(row) {
      this.addEditReview({titleName:row.outStorageStyle,id:row.id})
    },
    // 绑定工位卡
    bindCardId(row) {
      this.$layer.iframe({
        content: {
          content: BindCard,
          parent: this,
          data: { outStorageId: row.id }
        },
        area: defaultWindowSize(),
        title: '绑定工位卡',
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
          this.getTableData(this.pager)
        }
      })
    },
    /**
     * 作废表单
     */
    invalidTables(val) {
      const params = { id: val.id, invalidReason: '' }
      if (val.state == 'DELETED') {
        const h = this.$createElement
        this.$notify({
          title: '警告',
          message: h('i', { style: 'color: teal' }, '此出库单已作废!'),
          type: 'warning'
        })
        return
        // } else if (val.state == "REVIEWED" || val.state == "FINISHED") {
        //   const h = this.$createElement
        //   this.$notify({
        //     title: "警告",
        //     message: h("i", { style: "color: teal" }, "已审核不可作废!"),
        //     type: "warning",
        //   })
        //   return
      } else {
        this.$prompt('请输入作废原因', '作废出库单', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
          inputErrorMessage: '请您输入作废的原因',
          type: 'warning'
        })
          .then(({ value }) => {
            params.reason = value
            outStorageApi.outStorageInvalid(params).then((res) => {
              if (res.success || res.code == 20000) {
                this.$message({
                  type: 'success',
                  message: `操作成功！`
                })
                this.getTableData(this.pager)
              }
            })
          })
          .catch(() => {
            this.$message({
              type: 'info',
              message: '取消操作'
            })
          })
      }
    },
    inputChange(val,item){
      if(item.fieldName == 'blurry'){
        this.doSearch(null,this.$refs.formUpper.returnFormData())
        this.$nextTick(()=>{
          this.$refs.formUpper.$refs.blurryInput[0].focus()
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
  margin-top: 10px;
}
.head-button {
  background-color: red;
}
</style>
