<template>
  <div class="layer_dialog">
    <div class="bind_head">
      <div class="head_option flex">
        <el-button
          size="mini"
          icon="el-icon-folder"
          :disabled="
            form.state !== 'SAVED' && form.state !== '' && form.state !== null
          "
          :loading="saveLoading"
          @click="save"
        >保存</el-button>
        <el-button
          size="mini"
          icon="el-icon-search"
          :disabled="
            form.state === null ||
              form.state === '' ||
              form.state !== 'SAVED' ||
              form.state === 'REVIEWED' ||
              form.state === 'FINISHED'
          "
          @click="review"
        >审核</el-button>
        <el-button size="mini" icon="el-icon-zoom-out" :disabled="form.state !== 'REVIEWED'" @click="disReview">反审
        </el-button>
        <el-button
          size="mini"
          :disabled="form.state === 'REVIEWED' || form.state === 'FINISHED'"
          @click="taskImportDialog"
        >导入任务</el-button>
        <el-button
          size="mini"
          :disabled="form.state === 'REVIEWED' || form.state === 'FINISHED'"
          @click="materialImportDialog"
        >导入物料</el-button>
        <el-button
          :loading="sendErpLoading"
          size="mini"
          :disabled="!(form.state === 'REVIEWED' || form.state === 'FINISHED'||form.state === 'SUBMITTED')||buttJointArr.length<1"
          @click="sendErp"
        >发送到ERP</el-button>
      </div>
      <div class="head_info flex">
        <div class="flex_item">
          <div class="head_info_item flex">
            <div class="info_label">装箱单号</div>
            <div class="info_val text_hidden">
              {{ form.code }}
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">订单号</div>
            <div class="info_val text_hidden">
              {{ form.saleOrderCode }}
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">成品名称</div>
            <div id="none_bg_bor_sel" class="info_val text_hidden">
              <el-input
                v-model="form.prodName"
                readonly
                :disabled="
                  form.state === 'REVIEWED' || form.state === 'FINISHED'
                "
                size="mini"
                type="text"
              />
              <!-- @click.native="showMultipleName = true" -->
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">箱数</div>
            <div id="none_bg_bor_sel" class="info_val">
              <el-input
                v-model="form.boxNum"
                size="mini"
                onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                type="number"
                oninput="if(value.length>9)value=value.slice(0,9)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 任务表 -->
    <div class="bind_table">
      <el-table size="mini" stripe :data="form.mesBoxDetailDTOS" style="width: 100%" height="250px" max-height="250px">
        <template v-for="(item, index) in taskTableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="index === taskTableColumn.length - 1 ? null : item.width"
            align="center"
          >
            <template slot-scope="scope">
              <!-- 数量 -->
              <div v-if="item.field === 'number'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row.number"
                  size="mini"
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  type="number"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                />
              </div>
              <!-- 装箱率 -->
              <div v-else-if="item.field === 'packingRate'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row.packingRate"
                  size="mini"
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  type="number"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                />
              </div>
              <!-- 备注 -->
              <div v-else-if="item.field === 'remark'" id="none_bg_bor_sel">
                <el-input v-model="scope.row.remark" size="mini" />
              </div>
              <div v-else>
                <span>{{ scope.row[scope.column.property] }}</span>
              </div>
            </template>
          </el-table-column>
        </template>

        <el-table-column align="center" width="80" fixed="right">
          <template slot="header">
            <span>操作</span>
            <columnEditor :table-column="taskTableColumn" table-type="ext" />
          </template>
          <template slot-scope="scope">
            <el-button icon="el-icon-delete" size="mini" type="text" @click="delTask(scope.$index)" />
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 物料表 -->
    <div class="bind_table">
      <el-table
        size="mini"
        stripe
        :data="form.mesBoxMaterialDTOS"
        style="width: 100%"
        height="250px"
        max-height="250px"
      >
        <template v-for="(item, index) in materialTableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="
              index === materialTableColumn.length - 1 ? null : item.width
            "
            align="center"
          >
            <template slot-scope="scope">
              <!-- 数量 -->
              <div v-if="item.field === 'materialNumber' || item.field == 'purNumber'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row[scope.column.property]"
                  size="mini"
                  oninput="value=value.replace(/^\D*(\d*(?:\.\d{0,2})?).*$/g,'$1')"
                />
              </div>
              <!-- 备注 -->
              <div v-else-if="item.field === 'remark'" id="none_bg_bor_sel">
                <el-input v-model="scope.row.remark" size="mini" />
              </div>
              <div v-else>
                <span>{{ scope.row[scope.column.property] }}</span>
              </div>
            </template>
          </el-table-column>
        </template>

        <el-table-column align="center" width="80" fixed="right">
          <template slot="header">
            <span>操作</span>
            <columnEditor :table-column="materialTableColumn" table-type="ext" />
          </template>
          <template slot-scope="scope">
            <el-button icon="el-icon-delete" size="mini" type="text" @click="delMat(scope.$index)" />
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="footer">
      <div class="remark flex">
        <div class="remark_label">备注:</div>
        <el-input v-model="form.remark" size="mini" />
      </div>
      <div class="remark_info flex">
        <div class="remark_item flex_row">
          <div class="item_label">创建时间:</div>
          <div class="item_val">
            {{ form.gmtCreate }}
          </div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">开单人:</div>
          <div class="item_val">
            {{ form.writePeople }}
          </div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">审核人:</div>
          <div class="item_val">
            {{ form.reviewPeople }}
          </div>
        </div>
      </div>
    </div>

    <!-- 任务选择弹窗 -->
    <taskDialog ref="taskForm" :parent-form="form" />

    <!-- 多选物料 -->
    <el-dialog
      v-if="showMultiple"
      class="material-dialog multiple-material"
      title="选择物料"
      append-to-body
      :visible.sync="showMultiple"
      width="60%"
      lock-scroll
    >
      <!-- :father-material="form.mesBoxMaterialDTOS" -->
      <material :father-material="[]" @reception="reception" />
    </el-dialog>
    <!-- 点击成品名称选择物料 -->
    <el-dialog
      v-if="showMultipleName"
      class="material-dialog multiple-material"
      title="选择物料"
      append-to-body
      :visible.sync="showMultipleName"
      width="60%"
      lock-scroll
    >
      <material :father-material="[]" :material-type="['PRODUCT']" @reception="receptionName" />
    </el-dialog>
  </div>
</template>

<script>
import material from '@/components/material'
import columnEditor from '@/components/ColumnEditor2'
import bindEncasement from '@/api/bind/bindEncasement'
import taskDialog from './taskDialog'
import { buttJoinGet, buttJoinPost, getApis } from '@/api/buttJoin'
export default {
  name: 'LayerDialog',
  components: {
    columnEditor,
    taskDialog,
    material
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: ''
    },
    postData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    buttJointArr: {
      type: Array
    }
  },
  data() {
    return {
      reviewDisable: true,
      showMultiple: false,
      showMultipleName: false,
      form: {
        state: null,
        mesBoxDetailDTOS: [],
        mesBoxMaterialDTOS: [],
        remark: '',
        boxNum: ''
      },
      taskTableColumn: [],
      materialTableColumn: [],
      saveLoading: false,
      sendErpLoading: false
    }
  },
  watch: {
    postData: {
      handler: function() {
        this.taskTableColumn = this.postData.taskTableColumn
        this.materialTableColumn = this.postData.materialTableColumn
        this.postData.form ? (this.form = this.postData.form) : ''
      },
      deep: true,
      immediate: true
    },
    'form.state': {
      handler() {
        this.form.state !== 'SAVED' && this.form.state !== 'REVIEWED'
          ? (this.reviewDisable = true)
          : (this.reviewDisable = false)
      }
    }
  },
  created() {
    this.getApis()
  },
  methods: {
    confirm() {
      if (this.form.mesBoxDetailDTOS.length > 0) {
        let flag = 0
        this.form.mesBoxDetailDTOS.forEach((item) => {
          if (
            item.bindNum === null ||
            item.bindNum === '' ||
            item.bindNum === 0
          ) {
            flag = 1
          }
        })
        if (flag === 1) {
          this.$message.warning('请填写组装数量！')
          return
        }
      }
      if (this.form.finishedNum === this.form.number) {
        this.$message.warning('目前数量已完成！')
        return
      }
      if (
        parseInt(this.form.thisFinishedNum) +
        (parseInt(this.form.finishedNum) || 0) >
        this.form.number
      ) {
        this.$message.warning('本次完成数超出最大值')
        return
      }
      bindEncasement.sure(this.form).then((res) => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.form.finishedNum = res.data.content.finishedNum
          this.form.thisFinishedNum = 0
        }
      })
    },

    checkThisFinishNum() {
      if (
        parseInt(this.form.thisFinishedNum) +
        (parseInt(this.form.finishedNum) || 0) >
        this.form.number
      ) {
        this.$message.warning('本次完成数超出最大值')
        // this.form.thisFinishedNum = this.form.number - this.form.finishedNum
      }
    },

    save() {
      if (this.form.mesBoxDetailDTOS.length === 0) {
        this.$message.warning('请至少选择一条任务')
        return
      }
      // 后端接收的字段是这两个 保存修改需要复制这两个字段
      this.form.mesBoxDetailVOList = this.form.mesBoxDetailDTOS
      this.form.mesBoxMaterialVOList = this.form.mesBoxMaterialDTOS
      this.saveLoading = true
      bindEncasement.saveOrder(this.form).then((res) => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.form = res.data.content
          this.saveLoading = false
        } else {
          this.saveLoading = false
        }
      })
    },

    review() {
      bindEncasement.review(this.form.id).then((res) => {
        if (res.success) {
          this.buttJointArr.forEach(async item => {
            if (item.triggerNode === 'REVIEW') {
              const r = await buttJoinGet(item, { id: this.form.id, flag: false })
            }
          })
          this.$message.success('操作成功！')
          // this.form.state = 'REVIEWED'
          this.form = res.data.content
          this.$forceUpdate()
        }
      })
    },
    // 发送到erp
    sendErp() {
      this.sendErpLoading = true
      this.buttJointArr.forEach(async item => {
        if (item.triggerNode === 'FINISH') {
          const r = await buttJoinGet(item, { id: this.form.id, flag: true })
          if (r.success) {
            this.sendErpLoading = false
            this.$message.success('发送成功！')
          } else {
            this.sendErpLoading = false
          }
        }
      })
    },
    disReview() {
      bindEncasement.disReview(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.form = res.data.content
        }
      })
    },

    finish() {
      bindEncasement.finish(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.form.state = 'FINISHED'
        }
      })
    },
    // 点击导入物料选择物料
    reception(val) {
      if (!val) return (this.showMultiple = false)
      if (val.length > 0) {
        const arr = val.map((item) => {
          item.id = null
          return {
            ...item,
            materialName: item.name,
            materialId: item.materialId,
            spec: item.size,
            number: 0,
            bindNum: item.unit,
            remark: ''
          }
        })
        this.form.mesBoxMaterialDTOS = [...this.form.mesBoxMaterialDTOS, ...arr]
        console.log(this.form.mesBoxMaterialDTOS)
        this.showMultiple = false
      }
    },
    // 点击成品名称选择物料回调
    receptionName(val) {
      if (!val) return (this.showMultipleName = false)
      if (val.length > 0) {
        console.log(val)
        this.form.prodName = val[0].name
        this.form.prodId = val[0].id
        this.showMultipleName = false
      }
    },
    delTask(index) {
      this.form.mesBoxDetailDTOS = this.form.mesBoxDetailDTOS.filter(
        (item, idx) => {
          return idx !== index
        }
      )
      if (this.form.mesBoxDetailDTOS.length === 0) {
        this.form.saleOrderId = ''
        this.form.prodName = ''
        this.form.prodId = ''
        this.form.saleOrderCode = ''
      }
    },

    delMat(index) {
      this.form.mesBoxMaterialDTOS = this.form.mesBoxMaterialDTOS.filter(
        (item, idx) => {
          return idx !== index
        }
      )
    },

    materialImportDialog() {
      this.showMultiple = true
    },

    taskImportDialog() {
      this.$refs.taskForm.openDialog(this.form.mesBoxDetailDTOS, this.form)
    },

    // 接收选择的任务
    getTask(data, type) {
      if (type === 'new') {
        Object.assign(this.form, data)
        data.mesBoxDetailVOList.forEach((item) => {
          this.form.mesBoxDetailDTOS.push(item)
        })
      } else {
        data.forEach((item) => {
          this.form.mesBoxDetailDTOS.push(item)
        })
      }
    },
    async getApis() {
      const res = await getApis('BOX')
      if (res.success) {
        this.buttJointArr = res.data.content
      }
    }
  }
}
</script>

<style lang="scss" scoped>
// 列设置
::v-deep .comp {
  display: inline;
}

.layer_dialog {
  width: 100%;

  .bind_head {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .head_info {
      background: #fff;
      color: #888;
      border-radius: 4px;
      border: solid 1px #b6b6b6;
      margin: 0 5px;
      font-size: 12px;
      height: 20px;

      .flex_item {
        display: flex;

        .head_info_item {
          .head_info_btn {
            margin-right: 15px;
            line-height: 0;
          }

          .info_label {
            line-height: 20px;
            padding: 0 5px;
          }

          .info_val {
            width: 100px;
            line-height: 20px;
            padding: 0 5px;
            color: #000;
          }
        }
      }
    }

    .head_option {
      font-size: 14px;
      width: 100%;

      .option_btn {
        color: #666;
        border-color: none;
        background-color: transparent;

        &:hover {
          color: #1890ff;
        }
      }
    }
  }

  .bind_table {
    padding: 2px 0;
    margin: 0 2px;
  }

  .footer {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .remark {
      margin: 2px;
      height: 28px;

      .remark_label {
        padding-left: 5px;
        width: 50px;
        height: 28px;
        line-height: 28px;
        color: #666;
        font-size: 14px;
      }
    }

    .remark_info {
      justify-content: flex-end;
      padding: 5px;

      .remark_item {
        .item_label {
          font-size: 12px;
          color: #666;
        }

        .item_val {
          margin-left: 10px;
          font-size: 12px;
          width: 120px;
        }
      }
    }
  }
}
</style>

<style rel="stylesheet/scss" lang="scss">
.head_option {
  .el-button--mini {
    border: none;
    background: none;
  }
}

// 无边框背景输入/下拉
#none_bg_bor_sel {
  .el-input--mini .el-input__inner {
    height: 18px;
    line-height: 18px;
    border: none !important;
    background: none !important;
    padding: 0 5px;
  }

  .el-input__suffix {
    top: 1px;
  }

  .el-input--mini .el-input__icon {
    line-height: 20px;
  }

  .el-select .el-input .el-select__caret {
    font-size: 12px;
  }
}

// 复写表格
.bind_table {
  tbody {
    background-color: #ececec;
  }

  .el-table__body-wrapper {
    border-radius: 4px;
    background: #fafafa;
  }

  .el-table {
    background-color: transparent;
  }

  .el-table th.is-leaf,
  .el-table td {
    border-bottom: none;
  }

  .el-table::before,
  .el-table--group::after,
  .el-table--border::after {
    content: "";
    position: absolute;
    background-color: transparent;
    z-index: 1;
  }

  .el-table tr {
    height: 21px;
    line-height: 21px;
    background-color: transparent;
  }

  .el-table th {
    background-color: #999da5;
    color: #fff;
  }

  .el-table th>.cell {
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
  }

  .el-table--mini th,
  .el-table--mini td {
    padding: 0;
  }

  .el-table-column--selection .cell {
    padding-left: 10px;
    padding-right: 10px;
  }

  .el-table__row--striped {
    background: #ececec;
  }

  .el-checkbox__inner {
    width: 12px;
    height: 12px;
  }

  // 没有数据时显示文字颜色
  .el-table__empty-text {
    color: #888;
  }

  // 滚动条所影响样式
  .el-table__body,
  .el-table__footer {
    // width: calc(100% - 3px) !important;
  }

  .el-table__header {
    // width: calc(100% + 17px) !important;
  }

  .el-table .cell {
    line-height: 21px;
    // 表头文字过长省略
    word-break: keep-all;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.layer_dialog {
  .el-popper {
    z-index: 100001 !important;
  }
}
</style>
