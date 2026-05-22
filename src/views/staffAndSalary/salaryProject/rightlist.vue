<template>
  <div class="mainDiv">
    <div style="width: 90%; margin: 0px 50px">
      <el-col :span="24">
        <!-- <el-col :span="24">
          <div style="width: 99.2%" @click="add()">
            <span>+ 添加</span>
          </div>
        </el-col> -->
        <el-table size="mini" :data="master_user.data" style="width: 100%; margin: auto" highlight-current-row>
          <!-- <el-table-column type="index"></el-table-column> -->
          <el-table-column v-for="(item, index) in master_user.columns" :label="item.label" :prop="item.prop"
            :width="item.width" :key="index" fixed>
            <template slot-scope="scope">
              <span v-if="scope.row.isSet && item.label == '项目名称'">
                <el-input v-focus ref="saveTagInput" size="mini" placeholder="请输入内容"
                  v-model="master_user.sel[item.prop]" @blur="handleInputBlur(scope.row)"></el-input>
              </span>
              <span v-else>{{ scope.row[item.prop] }}</span>
            </template>
          </el-table-column>
          <el-table-column label="修改" fixed="right" width="300">
            <template slot-scope="scope">
              <el-button icon="el-icon-edit" style="cursor: pointer" @click="editRow(scope.row, scope.column)" type="primary" size="mini">编辑
              </el-button>

              <el-button type="success" @click="onit(scope.row, scope.column)"> 插入 </el-button>
              <!-- <span style="cursor: pointer" @click="eName(scope.row)"
                >名称</span
              > -->
              <el-button icon="el-icon-delete" style="cursor: pointer" @click="deleteRow(scope.$index, scope.row)" size="mini" type="danger">
                删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <!-- <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      current-page.sync="1"
      :page-sizes="[10, 20, 30, 40]"
      :page-size="10"
      layout="sizes, prev, pager, next"
      :total="100">
    </el-pagination> -->
      </el-col>
    </div>

    <!-- 公式编辑弹窗 -->
    <formulasEditor v-if="formulasEditorVisable" ref="formulasEditor" :formulas-data="formulas"
      :process-parameter="processParameter" />
  </div>
</template>

<script>
import * as setFilesApi from "@/api/warehouse/salaryProject";
import formulasEditor from "./formulasEditor";
export default {
  // directives: {
  //   //注册一个局部的自定义指令 v-focus
  //   focus: {
  //     // 指令的定义
  //     inserted: function (el) {
  //       // 聚焦元素
  //       el.querySelector('input').focus()
  //     }
  //   }
  // },
  components: {
    formulasEditor,
  },
  props: {
    type_id: null,
  },
  data() {
    return {
      a: [],
      // 工艺参数
      processParameter: [],
      // 用于存储每次打开编辑的公式
      formulas: "",
      formulasEditorVisable: false,
      master_user: {
        typeid: null,
        materialTypeData: [],
        sel: null, //选中行
        columns: [
          {
            prop: "sort",
            label: "序号",
          },
          {
            prop: "fieldName",
            label: "项目编码",
          },
          {
            prop: "title",
            label: "项目名称",
          },
          {
            prop: "formula",
            label: "工资公式",
          },
          {
            prop: "wageType",
            label: "工资类型",
          },
        ],
        data: [],
      },
    };
  },
  methods: {
    onit(a, b) {
      // console.log(this.typeid);
      setFilesApi
        .insert(a)
        .then((res) => {
          if (res.success) {
            if (res.message == '') {
              this.$message.success("插入成功");
              this.thislist(this.typeid)
            } else {
              this.$message.warning(res.message);
            }
          } else {
            this.$message.error("获取信息失败");
          }
        })
        .catch(() => { });
    },
    // handleSizeChange(val) {
    //   console.log(`每页 ${val} 条`);
    // },
    // handleCurrentChange(val) {
    //   console.log(`当前页: ${val}`);
    // },
    //获取表格信息
    thislist(id) {
      this.typeid = id;
      if (id) {
        setFilesApi
          .findByJob(this.typeid)
          .then((res) => {
            if (res.success) {
              this.master_user.data = res.data.content;
            } else {
              this.$message.error("获取信息失败");
            }
          })
          .catch(() => { });
      }
    },
    //查询岗位
    payJob() {
      setFilesApi
        .pay_job()
        .then((res) => {
          if (res.success) {
            console.log(res, "查询岗位");
          } else {
            this.$message.error("查询失败");
          }
        })
        .catch(() => { });
    },
    //岗位数据统计
    JobStatistics() {
      setFilesApi
        .JobStatistics()
        .then((res) => {
          if (res.success) {
            console.log(res, "岗位数据统计");
          } else {
            this.$message.error("数据统计失败");
          }
        })
        .catch(() => { });
    },

    //编辑公式
    setFormulas(data, row, column, name, value) {
      row.formula = data;
      row.title = name;
      row.wageTypeId = value;
      // console.log(data,row,column,name,value,44444);
      if (row.title != null) {
        setFilesApi
          .updates(row)
          .then((res) => {
            if (res.success) {
              this.thislist(this.typeid);
              this.$message.success("保存成功！");
              row.isSet = false;
            } else {
              this.thislist(this.typeid);
              this.$message.error("保存失败");
            }
          })
          .catch(() => { });
      } else if (row.title === null) {
        this.$message.error("请先输入项目名称");
        this.thislist(this.typeid);
        row.isSet = false;
      }
    },
    editRow(row, column) {
      // this.master_user.sel = row;
      // row.isSet = true;
      //编辑\
      this.formulasEditorVisable = true;
      this.$nextTick(function () {
        this.$refs.formulasEditor.initData(row, column);
        this.$refs.formulasEditor.title = column.label + "公式编辑";
      });
      // 获取工艺编辑公式参数
      this.processParameter = [];
      for (let i = 0; i < this.master_user.data.length; i++) {
        this.a = this.master_user.data[i].title;
        if (this.master_user.data[i].title !== null) {
          this.processParameter.push(this.a);
        }
      }
      this.processParameter.push.apply(this.processParameter, [
        "工龄",
        "残疾等级",
        "残疾类型",
        "独生子女",
        "养老金",
        "大病医疗",
        "公积金",
        "年金",
        "住房贷款",
        "医疗金",
        "子女教育",
        "住房租金",
        "失业金",
        "赡养老人",
        "继续教育",
        "标准工资",
        "社保基数",
        "岗位工资",
        "+",
        "-",
        "*",
        "/",
      ]);
      // console.log(this.processParameter, "srgt");
    },
    deleteRow(index, rows) {
      // console.log(this.typeid,777777777);
      //删除
      setFilesApi
        .del(rows.id)
        .then((res) => {
          if (res.success) {
            this.thislist(this.typeid);
            this.$message.success("删除成功");
          } else {
            this.$message.error("删除失败");
          }
        })
        .catch(() => { });
    },
  },
  mounted() { },
};
</script>

<style lang="scss" scoped>
.mainDiv {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  padding: 20px;
  height: 85vh;
}

.firstDiv {
  width: 180px;
  text-align: right;
  color: #999999;
  flex-shrink: 0;
  border: 1px solid #dcdfe6;
}

.bothSides {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.menuItem {
  height: 40px;
  line-height: 40px;
  text-align: center;
  background-color: #545c64;
  font-size: 14px;

  &:hover {
    border-radius: 10px;
    background-color: #409eff;
  }

  .el-menu-vertical {
    border: 3px solid rgb(84, 92, 100);
    border-radius: 10px;
    z-index: 100;

    i {
      color: #777777;
    }
  }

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

  .head_title {
    position: relative;
    font-size: 14px;
    color: #666;
    height: 40px;
    display: flex;
    align-items: center;

    div:first-child {
      margin-right: 10px;
    }
  }
}
</style>