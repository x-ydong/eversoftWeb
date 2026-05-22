<template>
  <el-dialog
    class="plan-dialog"
    append-to-body
    :visible.sync="show"
    width="80%"
  >
    <div class="plan-title">
      <div class="title-top">
        <div class="left">
          <div class="work-code">{{ planForm.demandNumber }}</div>
          <div class="title-btns">
            <el-button
              v-permission="['admin','outPlan:add']"
              :disabled="planForm.sendStatus === '1' "
              style="backgroundColor:#dad8d8;fontSize:14px"
              icon="el-icon-folder-opened"
              plain
              @click="toSave"
            >
              保存
            </el-button>
            <el-button
              v-permission="['admin','outPlan:send']"
              :disabled="planForm.sendStatus === '1' "
              style="backgroundColor:#dad8d8;fontSize:14px"
              icon="el-icon-document-remove"
              plain
              @click="toSend"
            >
              发送到ERP
            </el-button>
            <!-- 暂时隐藏 -->
            <!-- <div class="btns-item">
              <span><i class="el-icon-printer" /></span>
              <span>打印</span>
            </div> -->

          </div>
        </div>
        <div class="right">
          <!-- 表格列控制组件 -->
          <columnEditor :table-column="tableColumn" @refreshColumn="getTableColumn" />
          <span class="column-icon"><i class="el-icon-setting" /></span>
          显示列配置
        </div>
      </div>

      <div class="title-textarea" />
    </div>
    <!-- 表单 -->
    <el-form
      ref="planForm"
      class="plan-form"
      :model="planForm"
    >
      <div class="table-block">
        <el-table
          :data="planForm.orpDetailDto"
          :highlight-current-row="false"
          style="width: 100%;"
        >
          <el-table-column type="index" />
          <template v-for="(item, index) in tableColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="item.width < 50 ? 50 : item.width "
              align="center"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="scope">
                <span
                  v-if="item.field === 'stateDesc'"
                  v-cellwidth="item.width"
                >{{ scope.row[scope.column.property] | handleWorkState }}</span>
                <span v-else v-cellwidth="item.width">{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template>
          <el-table-column />
        </el-table>
      </div>

      <div class="remark">
        <el-form-item
          prop="remark"
          style="width:100%;marginBottom:0"
        >
          <el-input
            v-model="planForm.remark"
            placeholder="备注"
            type="textarea"
            style="width:100%"
            size="mini"
          />
        </el-form-item>
      </div>
    </el-form>
  </el-dialog>
</template>

<script>
import { getDetailTableColumn, toSave, toSend } from '@/api/req/outPlan/task'
import columnEditor from '@/components/ColumnEditor2'

export default {
  components: {
    columnEditor
  },
  filters: {
    handleWorkState(val) {
      if (val === 'SAVED') return '保存'
      if (val === 'REVIEWED') return '反审核'
      if (val === 'SUBMITTED') return '提交'
      if (val === 'FINISHED') return '完成'
      if (val === 'DELETED') return 'DELETED'
    }
  },
  props: {
    showOutForm: {
      type: Boolean,
      required: true
    },
    detail: {
      type: [Array, Object],
      required: true
    }
  },
  data() {
    return {
      tableColumn: [],
      planForm: {
        demandNumber: null,
        remark: null,
        sendStatus: null,
        id: null,
        orpDetailDto: []
      }
    }
  },
  computed: {
    show: {
      get() {
        return this.showOutForm
      },
      set(val) {
        this.$emit('update:showOutForm', val)
      }
    }
  },
  watch: {
    detail: {
      handler(val) {
        if (val instanceof Array) {
          this.planForm.orpDetailDto = val
        } else {
          this.planForm = val
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.getTableColumn()
  },
  methods: {
    // 获取表格列配置数据
    getTableColumn() {
      getDetailTableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },
    // 保存
    async toSave() {
      if (this.planForm.sendStatus === '1') return this.handleMessage('发送后不能保存', 'warning')
      const res = await toSave(this.planForm)
      if (res.success) {
        this.planForm = res.data.content
        this.handleMessage('保存成功！')
        this.$emit('refresh')
      }
    },
    // 发送
    async toSend() {
      if (this.planForm.sendStatus === '1') return this.handleMessage('已经发送过', 'warning')
      if (!this.planForm.id) {
        this.handleMessage('请先保存', 'error')
      } else {
        const res = await toSend([this.planForm.id])
        if (res.success) {
          this.handleMessage('发送成功')
          this.planForm.sendStatus = '1'
          this.$emit('refresh')
        }
      }
    },
    handleMessage(msg, type = 'success', duration = 1500) {
      this.$message({
        message: msg,
        type,
        duration
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.plan-dialog {
  ::v-deep .el-dialog__header {
    padding: 5px;
    .el-dialog__headerbtn {
      top: 23px;
    }
  }
  ::v-deep .el-dialog__body {
    padding: 0 10px;
  }
}

.plan-title {
  background-color: #dad8d8;
  padding: 5px 10px;
  border-radius: 5px;
  .title-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .left {
      display: flex;
      align-items: center;
      .work-code {
          margin-left: 10px;
          font-size: 14px;
          font-weight: bold;
        }
      .title-btns {
        margin-left: 23px;
        display: flex;
        align-items: center;
        .btns-item {
          background-color: #dad8d8;
          color: rgb(68, 65, 65);
          cursor: pointer;
          margin-left: 15px;
        }

      }
    }
    .right {
      display: flex;
      align-items: center;
      margin-right: 30px;
      position: relative;
      cursor: pointer;
      .comp {
        position: absolute;
        top: -1px;
        left: 0;
        opacity: 0;
        ::v-deep .el-icon-setting {
          width: 85px;
          height: 14px;
        }
      }
    }
  }

  .title-textarea {
    margin-top: 5px;
    height: 25px;
    background-color: #fafafa;
    border-radius: 5px;
  }
}
.plan-form {
  padding-bottom: 10px;
  width: 100%;
  .table-block {
    padding: 20px 10px 10px;
    .el-table {
      ::v-deep .el-table__header {
        thead {
          tr {
						th:first-child {
							border-top-left-radius: 3px;
							border-bottom-left-radius: 3px;
						}
						th:last-child {
							border-top-right-radius: 3px;
							border-bottom-right-radius: 3px;
						}
            th {
							padding: 1px 0;
              background-color: #999ea4;
							.cell {
								padding: 0;
								color: #fff;
								height: 25px;
                line-height: 25px;
								background-color: #999ea4;
								border: 1px solid rgb(100, 95, 95);
								border-top: 0;
								border-bottom: 0;
								border-radius: 3px;
							}
            }
          }

        }
      }
      ::v-deep .el-table__body-wrapper {
				background-color: #ececec;
        .el-table__row:nth-child(even) {
					background-color: #ececec;
          td:first-child {
							border-top-left-radius: 8px;
              border-bottom-left-radius: 8px;
            .cell {
							border-top-left-radius: 8px;
              border-bottom-left-radius: 8px;
            }
          }
          td:last-child {
							border-top-right-radius: 8px;
              border-bottom-right-radius: 8px;
            .cell {
							border-top-right-radius: 8px;
              border-bottom-right-radius: 8px;
            }
          }
					td {
						background-color: #fff;
					}
        }
				.el-table__row:nth-child(odd) {
          background-color: #ececec;
        }
        .el-table__row {
          td {
            padding: 0;
						.cell {
							padding: 2px 0;
							text-align: center;
						}
          }
        }
      }
    }
  }

  .remark {
    background-color: #ececec;
    padding: 5px;
    border-radius: 5px;
  }
}

</style>
