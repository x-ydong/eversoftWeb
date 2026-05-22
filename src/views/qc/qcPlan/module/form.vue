<template>
  <div class="model_form">
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      :title="crud.status.title"
      width="55%"
    >
      <el-form
        ref="form"
        :model="form"
        :rules="rules"
        size="small"
        label-width="80px"
      >
        <el-form-item label="名称" prop="businessType">
          <el-input v-model="form.name" style="width: 200px" />
        </el-form-item>
        <div class="main">
          <el-table
            highlight-current-row
            :header-cell-style="{ 'text-align': 'center' }"
            :data="form.slaves"
            :cell-class-name="cellClass"
            style="width: 100%"
          >
            <el-table-column
              align="center"
              label="序号"
              type="index"
              width="50"
            />

            <template v-for="(item, index) in columnData">
              <el-table-column
                v-if="item.display"
                :key="index"
                :prop="item.field"
                :label="item.title"
                :width="item.width"
                align="center"
                :fixed="item.field === 'enabled' ? 'right' : false"
                :show-overflow-tooltip="false"
              >
                <template slot-scope="scope">
                  <el-select
                    v-if="
                      scope.column.property !== 'remark' &&
                      scope.column.property !== 'result'
                    "
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                    :multiple="scope.column.property == 'standardIds'"
                    @visible-change="$forceUpdate()"
                    style="width:100%;"
                  >
                    <el-option
                      v-for="ele in handleSelectOptions(scope.column.property)"
                      :key="ele.id"
                      :label="ele.username ? ele.username : ele.name"
                      :value="ele.id"
                    />
                  </el-select>

                  <el-input
                    v-else-if="
                      scope.column.property === 'remark' ||
                      scope.column.property === 'result'
                    "
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                    style="width:100%;"
                  />
                </template>
              </el-table-column>
            </template>
            <el-table-column min-width="1" />
            <el-table-column
              label="操作"
              align="center"
              width="60"
              fixed="right"
            >
              <template slot-scope="scope">
                <el-button
                  icon="el-icon-delete"
                  size="mini"
                  type="danger"
                  class="delOld"
                  @click="delOld(scope)"
                />
              </template>
            </el-table-column>

            <el-table-column width="100" fixed="right">
              <template slot="header">
                <div class="plus">
                  <el-button size="mini" icon="el-icon-plus" @click="addNew" />
                  <columnEditor :table-column="columnData" />
                </div>
              </template>
            </el-table-column>
          </el-table>
          <div style="display: flex; justify-content: end; background: white">
            <TemplatePrint
              :print-template="printTemplate"
              v-if="(state == 'REVIEWED' || 'SAVED') && id"
              :module-name="'OUT_STORAGE'"
            />
          </div>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="text" @click="crud.cancelCU"> 取消 </el-button>
        <el-button
          :loading="crud.status.cu === 2"
          type="primary"
          @click="crud.submitCU"
        >
          确认
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import crudLine from "@/api/plan/line";
import { form } from "@crud/crud";
import CRUD from "@crud/crud";
import bus from "@/utils/bus";
import columnEditor from "@/components/ColumnEditor";
import TemplatePrint from "@/components/TemplatePrint";
const defaultForm = {
  id: null,
  name: null,
  enabled: true,
  slaves: [],
  remark: null,
  result: null,
};
export default {
  cruds() {
    return CRUD({
      // crud方法
      crudMethod: { ...crudLine },
    });
  },
  mixins: [form(defaultForm)],
  components: {
    columnEditor,
    TemplatePrint,
  },
  data() {
    return {
      // 任务详情
      // form: {
      //   name:'aaaa',
      //   slaves: [],
      //   remark: [],
      // },
      columnData: [],
      qcst: [], // 获取检验标准
      qcme: [], // 获取检验方式
      qcpr: [], // 获取质检项目
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      // 将当前所在的工艺列传给工艺选择框的数据
      exisitProcess: [],
      rules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
      },
    };
  },
  watch: {
    "crud.status.cu": {
      handler(val) {
        if (val) {
          this.tableEdit();
        }
      },
    },
  },

  mounted() {
    this.standards();
    this.qcmethods();
    this.projects();
  },

  methods: {
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.form));
      this.printTemplate.details = JSON.parse(JSON.stringify(this.form.slaves));
      this.printTemplate.main.push(printDataObj);
    },
    // 判断下拉选项遍历的数组
    handleSelectOptions(property) {
      let options = [];
      if (property === "projectIds") {
        options = this.qcpr;
      } else if (property === "standardIds") {
        options = this.qcst;
      } else if (property === "methodIds") {
        options = this.qcme;
      }
      return options;
    },
    // 表格单元格类名
    cellClass({ row, column, rowIndex, columnIndex }) {
      return "cellclass";
    },
    // 添加新数据
    addNew() {
      this.$nextTick(() => {
        this.form.slaves.push({
          methodIds: [],
          projectIds: [],
          standardIds: [],
          slaveId: "",
          remark: null,
          result: null,
        });
      });
    },
    // 删除
    delOld({ $index, row, column }) {
      console.log(this.form.slaves, 1);
      if (this.form.slaves.length === 1) {
        this.$message.error("只剩最后一条任务了！");
        return;
      }

      // console.log(this.form.slaves, 2)
      if (this.form.slaves[$index].slaveId) {
        crudLine.delslaveId(this.form.slaves[$index].slaveId).then((res) => {
          if (res.success) {
            console.log("成功");
          }
        });
      }

      this.form.slaves.splice($index, 1);
      crudLine.tableEdit().then((res) => {
        if (res.success) {
          // console.log( "成功");
        }
      });
    },

    // 获取头上的标题
    tableEdit() {
      crudLine.tableEdit().then((res) => {
        if (res.success) {
          this.columnData = res.data.content;
          console.log(this.columnData, "获取表格列配置数据");
        }
      });
    },

    // 获取检验标准
    standards() {
      crudLine.standards().then((res) => {
        if (res.success) {
          this.qcst = res.data.content;
          // console.log(this.qcst, "获取检验标准");
        }
      });
    },
    // 获取检验方式
    qcmethods() {
      crudLine.qcmethods().then((res) => {
        if (res.success) {
          this.qcme = res.data.content;
          // console.log(this.qcme, "获取检验方式");
        }
      });
    },
    // 获取质检项目
    projects() {
      crudLine.projects().then((res) => {
        if (res.success) {
          this.qcpr = res.data.content;
          // console.log(this.qcpr, "获取质检项目");
        }
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
// 表单//表格
.el-table {
  ::v-deep .el-table td.cellclass {
    text-align: center !important;
  }
  ::v-deep th {
    height: 23px !important;
    padding: 0 !important;
    background-color: #999da5;
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
    font-size: 12px;
    font-weight: normal;
    color: #ffffff;
  }

  .el-button.delOld {
    padding: 0;
    border: none;
    width: 16px;
    height: 16px;
    background-color: rgba(255, 255, 255, 0.1);
    color: #676767;
    ::v-deep .el-icon-delete {
      font-size: 16px;
    }
  }
  ::v-deep .el-select {
    min-width: 130px;
    width: 100%;
  }
  ::v-deep td {
    padding: 0;
    .cell {
      padding: 0;
    }
  }
  ::v-deep table {
    background-color: #ececec;
  }
  ::v-deep .el-table__row:nth-of-type(odd) {
    background-color: rgba(250, 250, 250, 0.1);
  }
  ::v-deep .el-table__row:nth-of-type(even) {
    background-color: #ececec;
    border-radius: 5px;
    td:first-child {
      border-top-left-radius: 10px;
      border-bottom-left-radius: 10px;
    }
    td {
      background-color: #fff;
    }
  }
  ::v-deep .el-input-number {
    width: 100%;
    height: 28px !important;
    min-width: 110px !important;
    line-height: 28px !important;
    .el-input__inner {
      height: 28px !important;
      line-height: 28px !important;
    }
  }
  ::v-deep .el-input-number__decrease {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
  ::v-deep .el-input-number__increase {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
}
.main {
  background-color: #fafafa;
  .txt {
    padding: 10px 33px;
    color: #696a6b;
  }
}
// 列设置
.plus > ::v-deep .comp .comp_btn {
  right: 11px;
  top: -8px;
  padding: 2px;
  border: none;
  // background-color: #999da5;
  // color: #ffffff;
}
// 加号
.plus {
  display: flex;
  align-items: center;
  .el-button {
    padding: 6px 12px;
    border: none;
    background-color: #999da5;
    color: #ffffff;
  }
}

::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

.tabs_content {
  padding: 0 10px;
}
.img_box {
  width: 160px;
  height: 160px;
  position: absolute;
  right: 80px;
  top: 84px;
}
</style>

<style>
.img_box .disabledUpload .el-upload--picture-card {
  display: none !important;
}
</style>
