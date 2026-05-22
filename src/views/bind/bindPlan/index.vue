<template>
  <div class="app-container">
    <div class="cut-main">
      <!--工具栏-->
      <div class="head-container cut">
        <eHeader
          :permission="permission"
          :bind-peoples="bindPeoples"
          :bind-process="bindProcess"
        />
        <crudOperation :permission="permission">
          <div slot="right">
            <!-- 排序筛选 -->
            <el-select
              ref="storSelect"
              v-model="crud.query.orderBy"
              size="small"
              style="width: 120px; position: relative"
              placeholder="默认排序"
              class="filter-item"
              @change="crud.toQuery()"
            >
              <el-option
                v-for="item in sortOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              :loading="saveSortLoading"
              :disabled="crud.query.hasPlan === '0'||crud.query.produceState!=='NO'||!crud.query.bindPeopleId"
              @click="saveSort"
            >
              保存排序
            </el-button>
            <el-button
              class="filter-item"
              :disabled="tableSelected.length < 1"
              size="mini"
              type="success"
              @click="handleMagneton('分配', 1)"
            >分配</el-button>
            <!-- 列表操作按钮开始-->
            <el-button
              class="filter-item"
              type="success"
              :disabled="
                tableSelected.length !== 1
                  ? true
                  : tableSelected[0].emergState === 'STOP'
              "
              size="mini"
              @click="handleEmergent(tableSelected[0], 'URGENT')"
            >
              {{
                tableSelected.length !== 1
                  ? "加急"
                  : tableSelected[0].emergState === "URGENT"
                    ? "取消加急"
                    : "加急"
              }}
            </el-button>
            <el-button
              class="filter-item"
              type="success"
              :disabled="
                tableSelected.length !== 1
                  ? true
                  : tableSelected[0].emergState === 'URGENT'
              "
              size="mini"
              @click="handleEmergent(tableSelected[0], 'STOP')"
            >
              {{
                tableSelected.length !== 1
                  ? "挂起"
                  : tableSelected[0].emergState === "STOP"
                    ? "取消挂起"
                    : "挂起"
              }}
            </el-button>
            <el-button
              :disabled="
                crud.query.hasPlan === '0' || tableSelected.length !== 1
              "
              class="filter-item"
              type="danger"
              size="mini"
              @click="handleEmergent(tableSelected[0], 'DEL')"
            >
              终止
            </el-button>
            <!-- 列表操作按钮结束 -->
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              @click="isShowMt = true"
            >物料计划
            </el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              @click="isShowOt = true"
            >外协计划
            </el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              :disabled="tableSelected.length === 0"
              @click="showMaterialState = true"
            >到料状态
            </el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              :loading="downLoad"
              :disabled="!crud.data.length>0"
              @click="deriveOrder"
            >导出
            </el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              :disabled="!crud.data.length>0"
              @click="printOrder"
            >打印
            </el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              @click="overHistory"
            >完工历史
            </el-button>
          </div>
          <columnEditor
            slot="planTableColumn"
            :table-column="tableColumn"
            icon="el-icon-s-tools"
          />
        </crudOperation>
      </div>
      <!--表格渲染-->
      <el-table
        ref="table"
        v-loading="crud.loading"
        :data="crud.data"
        row-key="id"
        :highlight-current-row="true"
        style="width: 100%"
        max-height="600"
        :row-style="{ height: '50px' }"
        @selection-change="tableSelectedChange"
        @select="pinSelect"
      >
        <el-table-column type="selection" />
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            :show-overflow-tooltip="item.field !== 'enabled'"
          />
        </template>
        <!-- 弥补列数的空列 -->
        <el-table-column />
        <el-table-column fixed="right" label="操作" width="250" align="center">
          <template slot-scope="scope">
            <el-button
              type="info"
              :disabled="crud.query.produceState=='FINISH'||crud.query.hasPlan !== '1'||scope.row.state==2"
              size="small"
              @click="tabClick(scope.row, 0)"
            >{{ scope.row.state != 0 ? "取消" : "准备" }}</el-button>
            <el-button
              type="warning"
              :disabled="crud.query.produceState=='FINISH'||crud.query.hasPlan !== '1'"
              size="small"
              @click="tabClick(scope.row, 1)"
            >
              {{
                scope.row.state == 1
                  ? "开工"
                  : scope.row.state == 2
                    ? "取消"
                    : "开工"
              }}
            </el-button>
            <el-button
              type="danger"
              :disabled="crud.query.produceState=='FINISH'||crud.query.hasPlan !== '1'"
              size="small"
              @click="tabClick(scope.row, 2)"
            >完工</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 交期看板 -->
      <delivery-time
        :all-total="allTotal"
        :show-delivery-time="showDeliveryTime"
        :delivery-data="deliveryData"
      />
      <!--分页组件-->
      <!-- v-show="crud.query.hasPlan === '0'" -->
      <pagination />

      <!-- 外协 -->
      <template v-if="showOutDetail">
        <out-detail
          :show-out-detail.sync="showOutDetail"
          :temporary="true"
          :import-flag="false"
          :detailmainform="outData"
          title="新增外协"
          @refresh="addRefresh"
        />
      </template>
      <!-- 加急挂起原因弹框 -->
      <el-dialog
        class="emergent-dialog"
        append-to-body
        :title="emergent.title"
        :visible.sync="emergent.show"
        width="30%"
        top="30vh"
        :close-on-click-modal="false"
      >
        <el-input
          v-model="emergent.reason"
          type="textarea"
          :placeholder="emergent.placeholder"
        />
        <span slot="footer" class="dialog-footer">
          <el-button @click="emergent.show = false">取 消</el-button>
          <el-button
            type="primary"
            :loading="diaLoading"
            @click="handleEmergent(null, 'submit')"
          >确 定</el-button>
        </span>
      </el-dialog>
      <!-- 物料计划弹框 -->
      <template v-if="isShowMt">
        <material-task :is-show-mt.sync="isShowMt" />
      </template>

      <!-- 外协计划弹框 -->
      <template v-if="isShowOt">
        <out-task :is-show-ot.sync="isShowOt" />
      </template>

      <!-- 分配任务 -->
      <template v-if="showMagneton">
        <taskAllocation
          :bind-peoples="bindPeoples"
          :title="magnetonTitle"
          :show-change-machine.sync="showMagneton"
          :selections="magnetonData"
          work-group="POSTPRINT"
          @receive="planSch"
        />
      </template>
      <!-- 完工 -->
      <finisDialog
        ref="finisDialog"
        :bind-peoples="bindPeoples"
        @fetchData="wanGongSuccess"
      />
      <!-- 报工历史 -->
      <historyForm ref="historyForm" />
    </div>
    <iframe id="oprs-iframe" width="0" height="0" frameborder="0" />
    <!-- 到料状态 -->
    <template v-if="showMaterialState">
      <materialState :table-selected="tableSelected" :show-schedule-report.sync="showMaterialState" />
    </template>

  </div>
</template>

<script>
import finisDialog from './module/finisDialog'
import historyForm from './module/historyForm'
import taskAllocation from './module/allocation'
import MaterialTask from '@/components/MaterialTask'
import columnEditor from '@/components/ColumnEditor'
import OutDetail from '@/components/OutDetail'
import OutTask from '@/components/OutTask'
import deliveryTime from '../components/deliveryTime.vue'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import { planOut } from '@/api/production/plan'
import bindPlan from '@/api/bind/bindPlan'
import { download } from '@/api/data'
import { downloadFile, print } from '@/utils/index'
import Sortable from 'sortablejs' // 表格排序插件
import materialState from './module/materialState'
export default {
  name: 'BindPlan',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    OutDetail,
    deliveryTime,
    MaterialTask,
    taskAllocation,
    OutTask,
    finisDialog,
    historyForm,
    materialState
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: '/mes/bind-plan/page',
      sort: ['id,desc'],
      query: {
        hasPlan: '0',
        orderBy: 0
      }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      tableColumn: [],
      //   排序选项--------------
      sortOptions: [
        {
          label: '默认排序',
          value: 0
        },
        {
          label: '交货时间',
          value: 1
        }
      ],
      // 组装工下拉框
      bindPeoples: [],
      bindProcess: [],
      permission: {},
      // 表格勾选
      tableSelected: [],
      // 外协--------------------------------
      showOutDetail: false,
      outData: {},

      // 表格高度
      tableHeight: 100,
      // 加急挂起
      emergent: {
        title: '',
        show: false,
        reason: '',
        placeholder: '请输入加急原因',
        type: '',
        row: {}
      },
      // 物料需求计划
      isShowMt: false,
      isShowOt: false,
      // 交期看板------------
      showDeliveryTime: false,
      allTotal: 0,
      loading: false,
      lazyLoadQuery: {
        current: 2,
        size: 50,
        total: '',
        allow: true
      },
      // 保存排序转圈圈
      saveSortLoading: false,
      /* shift按下flag */
      shiftFlag: false,
      originIndex: null, // shift全选起点
      endIndex: null,
      diaLoading: false,
      // 任务分配 --------------------
      showMagneton: false,
      magnetonTitle: '机台调度',
      magnetonData: [],
      downLoad: false,
      showMaterialState: false
    }
  },
  computed: {
    deliveryData: {
      get() {
        if (this.crud.data && this.crud.data.length > 0) {
          return this.crud.data
        } else {
          return []
        }
      }
    }
  },
  watch: {
    'crud.query.hasPlan'(val) {
      if (val == '0') {
        this.showDeliveryTime = false
      } else {
        this.showDeliveryTime = true
      }
    }
  },
  created() {
    this.getTableColumn()
    this.getBindPeoples()
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  mounted() {
    /* 监听shift按下松开 */
    window.addEventListener('keydown', (code) => {
      // 这个是获取键盘按住事件
      if (code.key === 'Shift' && code.shiftKey) {
        this.shiftFlag = true
      }
    })
    window.addEventListener('keyup', (code) => {
      if (code.key === 'Shift' && code.shiftKey) {
        this.shiftFlag = false
      }
    })
    this.rowDrop()
  },
  methods: {
    [CRUD.HOOK.afterRefresh]() {
      this.allTotal = this.crud.page.total
      this.crud.data.forEach((item, index) => {
        // 遍历索引,赋值给data数据
        this.$set(item, 'index', index)
      })
    },
    async getBindPeoples() {
      const res1 = await bindPlan.getBindPeoples()
      const res2 = await bindPlan.getBindProcess()
      if (res1.success) {
        this.bindPeoples = res1.data.content
      }
      if (res2.success) {
        this.bindProcess = res2.data.content
      }
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await bindPlan.tableColumn()
      if (res.success) this.tableColumn = res.data.content
    },
    /* shift按下多选 */
    pinSelect(item, index) {
      if (this.shiftFlag) {
        if (item.length === 2) {
          item[0].index < item[1].index
            ? ((this.originIndex = item[0].index),
            (this.endIndex = item[1].index))
            : ((this.originIndex = item[1].index),
            (this.endIndex = item[0].index))
          this.endIndex - this.originIndex === 1
            ? (this.shiftFlag = false)
            : null
          for (let i = this.originIndex; i < this.endIndex; i++) {
            this.$refs.table.toggleRowSelection(this.crud.data[i], true)
          }
        } else {
          this.shiftFlag = false
        }
      }
    },
    // 表格勾选
    tableSelectedChange(val) {
      // 因为新点击的是push进去的 所以新点击的反而排在了数组的最后 为了方便移动 所以排个序
      if (val.length > 0) {
        val.forEach((item) => {
          item.index = this.crud.data.findIndex((it) => it.id === item.id)
        })
        val.sort((a, b) => a.index - b.index)
      }
      /* shift多选会影响这里选中 */
      if (this.shiftFlag) {
        if (val.length > this.tableSelected.length) {
          this.tableSelected = val
        }
      } else {
        this.tableSelected = val
      }

      console.log(val, this.tableSelected)
    },
    // 处理外协
    async handlOut() {
      const res = await planOut({
        group: 'CUTTING',
        planIds: this.tableSelected.map((item) => item.id)
      })
      if (res.success) {
        this.outData = res.data.content
        this.showOutDetail = true
      }
    },
    // 保存排序
    async saveSort() {
      this.crud.data.forEach((item, idx) => (item.sort = idx))
      this.saveSortLoading = true
      const res = await bindPlan.saveSort(this.crud.data)
      if (res.success) {
        this.$message({
          message: '保存排序成功',
          type: 'success',
          duration: 1500
        })
      } else {
        this.$message({
          message: '保存排序失败',
          type: 'error',
          duration: 1500
        })
      }
      this.crud.query.orderBy = 0
      this.crud.refresh()
      this.saveSortLoading = false
    },
    // 处理加急
    async handleEmergent(row, type) {
      if (row) {
        if (type === 'URGENT') {
          if (row.emergState === 'URGENT') {
            const res = await bindPlan.cancelEmerg(row.id)
            if (res.success) {
              this.$message({
                message: '取消成功',
                type: 'success',
                duration: 1500
              })
              this.emergent.show = false
              this.crud.refresh()
            }
          } else {
            this.emergent.title = '加急'
            this.emergent.placeholder = '请输入加急原因'
            this.emergent.show = true
            this.emergent.type = 'URGENT'
            this.emergent.row = row
          }
        }
        if (type === 'STOP') {
          if (row.emergState === 'STOP') {
            const res = await bindPlan.cancelEmerg(row.id)
            if (res.success) {
              this.$message({
                message: '取消成功',
                type: 'success',
                duration: 1500
              })
              this.emergent.show = false
              this.crud.refresh()
            }
          } else {
            this.emergent.title = '挂起'
            this.emergent.placeholder = '请输入挂起原因'
            this.emergent.show = true
            this.emergent.type = 'STOP'
            this.emergent.row = row
          }
        }
        if (type === 'DEL') {
          this.emergent.title = '终止'
          this.emergent.placeholder = '请输入终止原因'
          this.emergent.show = true
          this.emergent.type = 'DEL'
          this.emergent.row = row
        }
      } else {
        let res = ''
        if (!this.emergent.reason) {
          return this.$message({
            message: '请输入原因',
            type: 'error'
          })
        }
        this.diaLoading = true
        if (this.emergent.type === 'DEL') {
          res = await bindPlan.finishPlan({
            delReason: this.emergent.reason,
            planId: this.emergent.row.id
          })
        } else {
          res = await bindPlan.emerg({
            emergEnum: this.emergent.type,
            reason: this.emergent.reason,
            planId: this.emergent.row.id
          })
        }

        if (res.success) {
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1500
          })
          this.emergent.reason = ''
          if (this.emergent.type === 'DEL') {
            this.saveMach()
          }

          this.diaLoading = false
          this.crud.refresh()
          this.emergent.show = false
        } else {
          this.diaLoading = false
        }
      }
    },
    // 分配任务
    async handleMagneton(type) {
      this.magnetonTitle = type
      this.magnetonData = this.tableSelected
      this.showMagneton = true
    },
    // 分配任务回调
    async planSch(data, flag) {
      // 确认分配
      if (flag) {
        const res = await bindPlan.planSch(data.magnetonData)
        if (res.success) {
          this.$message({
            message: '分配成功',
            type: 'success',
            duration: 1500
          })
          this.crud.refresh()
          this.showMagneton = false
        } else {
          this.showMagneton = false
        }
      } else {
        this.showMagneton = false
      }
    },
    // 表格拖拽排序
    rowDrop() {
      const tbody = this.$refs.table.$el.querySelectorAll(
        '.el-table__body-wrapper > table > tbody'
      )[0]
      const _this = this
      Sortable.create(tbody, {
        onEnd({ newIndex, oldIndex }) {
          const currRow = _this.crud.data.splice(oldIndex, 1)[0]
          _this.crud.data.splice(newIndex, 0, currRow)
        }
      })
    },
    // 新增外协回调
    addRefresh() {
      this.crud.refresh()
      this.saveMach()
    },
    // 终止,完工接口成功后调用
    async saveMach() {
      const res = bindPlan.savePlans(this.emergent.row.bindPeopleId)
      if (res.success) {
        console.log(res, '成功')
      }
    },
    // 准备开工完工操作
    async tabClick(row, type) {
      const { state, id, bindPeopleId, bindId, processId } = row
      let res = null
      if (type === 0) {
        // 准备
        if (state === 0) {
          res = await bindPlan.bindReady(bindPeopleId, id)
        } else {
          // 取消准备
          res = await bindPlan.cancelFinish(id)
        }
      } else if (type === 1) {
        // 已开工状态是2  取消开工 否则都调用开工
        if (state === 2) {
          res = await bindPlan.cancelFinish(id)
        } else {
          res = await bindPlan.bindBegin(bindPeopleId, id)
        }
      } else {
        // 完工
        res = await bindPlan.getFinish(id)
        if (res.success) {
          res.data.content.bindId = bindId
          res.data.content.processId = processId
          res.data.content.finishers = []
          if (bindPeopleId) {
            res.data.content.finishers = [bindPeopleId]
          }
          this.$refs.finisDialog.show(res.data.content)
        }
      }
      if (type !== 2 && res.success) {
        this.$message({
          message: '操作成功',
          type: 'success',
          duration: 1500
        })
        this.crud.refresh()
      }
    },
    // 完工成功回调
    wanGongSuccess() {
      this.crud.refresh()
      this.saveMach()
    },
    // 打印
    async printOrder() {
      const res = await bindPlan.printOrder()
      if (res.success) {
        const thislist = res.data.content
        const listpush = [
          thislist,
          [
            {
              tasekNumber: thislist.length,
              page: 1,
              surplussum: 0
            }
          ]
        ]
        console.log(listpush, '打印')
        const templateId = 'a291edc4a13d46a49e5e19e7a0e2466c'
        print(templateId, listpush, 'much')
      }
    },
    // 导出
    async deriveOrder() {
      this.downLoad = true
      const url = '/mes/bind-plan/download'
      download(url, this.crud.query)
        .then((result) => {
          downloadFile(result, '印刷报工数据', 'xlsx')
          this.downLoad = false
        })
        .catch(() => {
          this.downLoad = false
        })
    },
    // 完工历史
    overHistory() {
      this.$refs.historyForm.openDialog()
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .is-current {
  .el-tree-node__content {
    background-color: #e8f0f9 !important;
  }
}
.selectBtn {
  width: 100%;
  padding-top: 5px;
  padding-bottom: 5px;
  display: flex;
  flex-wrap: nowrap;
  justify-content: center;
  position: absolute;
  bottom: 0;
  background-color: #fff;
  button {
    padding-left: 12px;
    padding-right: 12px;
  }
}
.app-container {
  display: flex;
  .process-machine {
    width: 200px;
    height: 100%;
    flex-shrink: 0;
    .slot_tree_node {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      padding-right: 8px;
      span {
        font-size: 14px;
      }
      .disable_txt {
        font-size: 8px;
      }
    }
  }
  .cut-main {
    flex: 1;
    width: 0;
    ::v-deep .head-container.cut {
      .crud-opts {
        .span:first-child {
          display: none;
        }
        .file_upload {
          display: none;
        }
        .crud-opts-left {
          .el-button,
          .el-cascader,
          .el-select {
            margin-bottom: 5px;
          }
        }
      }
    }
    .el-table {
      ::v-deep .el-table__body-wrapper {
        z-index: 2;
        &::-webkit-scrollbar {
          height: 8px;
        }
      }
      ::v-deep .el-table__fixed-body-wrapper {
        height: calc(100% - 49px) !important;
      }
      .operation-header {
        ::v-deep .comp {
          display: inline;
          .comp_btn {
            right: -19px;
            top: 0;
            padding: 0;
            font-size: 12px;
          }
        }
      }
      .my-btns {
        display: flex;
        justify-content: space-evenly;
      }
    }
  }
}
</style>
