<template>
  <el-dialog class="plan-dialog" append-to-body :visible.sync="show" width="80%">
    <div class="plan-title">
      <div class="title-top">
        <div class="left">
          <div class="work-code">{{ planForm.code }}</div>
          <div class="title-btns">
            <el-button v-permission="['admin', 'mrp:add']" :disabled="planForm.state === '1'"
              style="backgroundColor:#dad8d8;fontSize:14px" icon="el-icon-folder-opened" plain @click="toSave">
              保存
            </el-button>
            <!-- :disabled="planForm.state === '1'" planFormState-->
            <el-button v-permission="['admin', 'mrp:send']" :disabled="planFormState === '1' ? true : false"
              style="backgroundColor:#dad8d8;fontSize:14px" icon="el-icon-document-remove" plain @click="toSend">
              生成ERP领料单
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
    <el-form ref="planForm" class="plan-form" :model="planForm">
      <div class="table-block">
        <el-table :data="planForm.mrpDetailDtoList" :highlight-current-row="false" style="width: 100%;">
          <el-table-column type="index" />
          <template v-for="(item, index) in tableColumn">
            <el-table-column v-if="item.display" :key="index" :prop="item.field" :label="item.title"
              :width="item.width < 50 ? 50 : item.width" align="center" :show-overflow-tooltip="true">
              <template slot-scope="scope">
                <span v-if="item.field !== 'number'" v-cellwidth="item.width">{{ scope.row[scope.column.property]}}</span>
                <span v-else-if="item.field == 'number' && planForm.state == 1 ">{{ scope.row[scope.column.property]}}</span>
                <el-input v-else v-model="scope.row[scope.column.property]" oninput="value=value.replace(/[^\d.]/g,'')" />
              </template>
            </el-table-column>
          </template>
          <el-table-column />
        </el-table>
      </div>

      <div class="remark">
        <el-form-item prop="remark" style="width:100%;marginBottom:0">
          <el-input v-model="planForm.remark" placeholder="备注" type="textarea" style="width:100%" size="mini" />
        </el-form-item>
      </div>
    </el-form>
  </el-dialog>
</template>

<script>
import { getDetailTableColumn, toSave, toSend, getApis } from '@/api/req/mrp/task'
import columnEditor from '@/components/ColumnEditor2'
import request from '@/utils/request'
export default {
  components: {
    columnEditor
  },
  props: {
    showMP: {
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
        code: null,
        remark: null,
        state: '0',
        id: null,
        mrpDetailDtoList: []
      },
      planFormState: 0,
      apis: []
    }
  },
  computed: {
    show: {
      get() {
        return this.showMP
      },
      set(val) {
        this.$emit('update:showMP', val)
      }
    }
  },
  watch: {
    detail: {
      handler(val) {
        if (val instanceof Array) {
          this.planForm.mrpDetailDtoList = val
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
  created() {
    this.getButtApis()
    console.log('触发')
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
      const res = await toSave(this.planForm)
      if (res.success) {
        this.planForm = res.data.content
        this.handleMessage('保存成功！')
        this.$emit('refresh')
      }
    },
    // 发送
    async toSend() {
      console.log(this.planForm, 'this.planForm')
      if (!this.planForm.id) {
        this.handleMessage('请先保存', 'error')
      } else {
        /* if (this.planForm.state == 1) {
          this.$confirm('当前物料需求已发送到ERP，如果重复发送需要先删除ERP中的单据，是否重新发送？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.toSendNetWork()
          })
        } else {
          this.toSendNetWork()
        } */
        this.toSendNetWork()

      }
    },
    handleMessage(msg, type = 'success', duration = 1500) {
      this.$message({
        message: msg,
        type,
        duration
      })
    },
    // 获取对接接口
    async getButtApis() {
      const res = await getApis()
      if (res.success) {
        this.apis = res.data.content
        console.log(res.data.content)
      }
    },
    async toSendNetWork() {
      const res = await toSend(this.planForm.id)
      if (res.success) {
        this.handleMessage('发送成功')
        this.planFormState = '1'
        this.$emit('refresh')
      }
      const arr = this.planForm.mrpDetailDtoList.map((item) => {
        return { id: item.workMaterialId, number: item.number }
      })
      if (this.apis.length > 0) {
        this.apis.forEach(async (item) => {
          const res = await this.requestTemplate(item, { worKMaterialDtoList: arr, code: this.planForm.mrpDetailDtoList[0].workCode, mrpCode: this.planForm.code })
          if (res.success) {
            console.log('调用成功')
          }
        })
      }
    },
    // 对接请求封装
    requestTemplate(item, data) {
      return request({
        url: `${item.url}`,
        method: 'post',
        data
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
        margin-left: 37px;
        display: flex;
        align-items: center;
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
