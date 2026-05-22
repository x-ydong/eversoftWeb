<template>
  <div>
    <div class="Table">
      <el-card class="box-card">
        <!-- <div class="Table-Header">
          <el-input
            style="width: 20%; margin-right: 20px"
            placeholder="请输入内容"
            prefix-icon="el-icon-search"
            v-model="search"
          >
          </el-input>
          <el-button type="success" icon="el-icon-search">搜索</el-button>
        </div> -->
        <div style="margin-top: 20px">
          <el-button type="primary" icon="el-icon-plus" @click="AddMenu(1)"
            >新增一级菜单</el-button
          >
          <el-button type="primary" icon="el-icon-plus" @click="AddMenu(2)"
            >新增二级菜单</el-button
          >
        </div>
        <el-card class="box-Tow" style="margin-top: 20px">
          <div slot="header" class="clearfix">
            <span>App权限管理</span>
          </div>
          <div class="text item">
            <el-tree :data="MenuData" node-key="id" :props="defaultProps">
              <span class="custom-tree-node" slot-scope="{ node, data }">
                <span>{{ node.label }}</span>
                <span>
                  <el-button type="text" size="mini" @click="remove(data)">
                    删除
                  </el-button>
                </span>
              </span>
            </el-tree>
          </div>
        </el-card>
      </el-card>
    </div>
    <!-- 新增弹窗 -->
    <el-dialog
      title="新增菜单"
      :visible.sync="AddDig"
      width="576px"
      :before-close="handleClose"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form ref="form" :rules="rules" :model="form" label-width="121px">
        <el-form-item v-if="MenuNum == 1" prop="remark" label="一级菜单名称">
          <el-input v-model="form.remark" style="width: 325px"></el-input>
        </el-form-item>
        <div v-if="MenuNum == 2">
          <el-form-item prop="pid" label="一级菜单">
            <el-select v-model="form.pid" placeholder="请选择一级菜单">
              <el-option
                v-for="item in MenuData"
                :key="item.id"
                :label="item.remark"
                :value="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item prop="remarks" label="二级级菜单名称">
            <el-input
              v-model="form.remarks"
              style="width: 325px"
              placeholder="请输入二级菜单名称"
            ></el-input>
          </el-form-item>
        </div>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="define('form')">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getPermissions, add, delect } from "@/api/system/AppPermission.js";
export default {
  data() {
    return {
      rules: {
        remark: [
          { required: true, message: "请输入一级菜单名称", trigger: "blur" },
        ],
        pid: [{ required: true, message: "请选择一级菜单", trigger: "change" }],
        remarks: [
          { required: true, message: "请输入二级菜单名称", trigger: "change" },
        ],
      },
      AddDig: false,
      MenuNum: null,
      search: "",
      tableData: [],
      form: {
        pid:'',
        remark:'',
        remarks:''
      },
      totalPages: 1,
      query: {
        current: 1,
        size: 10,
      },
      MenuData: [],
      defaultProps: {
        children: "children",
        label: "remark",
      },
      listTable: [],
    };
  },
  watch: {
    MenuData(val) {
      if (this.query.current > this.totalPages) {
        return;
      }
      this.query.current++;
      this.getTableColumn();
    },
  },
  created() {
    this.getTableColumn();
  },
  methods: {
    remove(data) {
      delect(`id=${data.id}`).then((res) => {
        if (res.success) {
          this.$message({
            showClose: true,
            message: "删除成功!",
            type: "success",
          });
          this.listTable = [];
          this.query = {
            current: 1,
            size: 10,
          };
          this.getTableColumn();
        }
      });
    },
    AddMenu(num) {
      if (num == 1) {
        this.MenuNum = num;
        this.AddDig = true;
      } else {
        this.MenuNum = num;
        this.AddDig = true;
      }
    },
    handleClose() {
      this.AddDig = false;
      this.form.remark = "";
      this.form.pid = "";
      this.form.remarks = "";
    },
    // 确定
    define(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.MenuNum == 1) {
            const Date = { remark: this.form.remark };
            add(Date).then((res) => {
              if (res.success) {
                this.$message({
                  showClose: true,
                  message: "添加成功",
                  type: "success",
                });
                this.AddDig = false;
                this.form.remark = "";
                this.listTable = [];
                this.query = {
                  current: 1,
                  size: 10,
                };
                this.getTableColumn();
              }
            });
          } else {
            add({ pid: this.form.pid, remark: this.form.remarks }).then(
              (res) => {
                if (res.success) {
                  this.$message({
                    showClose: true,
                    message: "添加成功",
                    type: "success",
                  });
                  this.AddDig = false;
                  this.form.pid = "";
                  this.form.remarks = "";
                  this.listTable = [];
                  this.query = {
                    current: 1,
                    size: 10,
                  };
                  this.getTableColumn();
                }
              }
            );
          }
        } else {
          this.$message({
            showClose: true,
            message: "请输入完整信息!",
            type: "error",
          });
          return false;
        }
      });
    },
    // 取消
    cancel() {
      this.AddDig = false;
      this.form.remark = "";
      this.form.pid = "";
      this.form.remarks = "";
    },
    // 获取表格数据
    getTableColumn() {
      getPermissions(`current=${this.query.current}&size=10`).then((res) => {
        if (res.success) {
          this.totalPages = res.data.totalPages;
          this.listTable = [...this.listTable, ...res.data.content];
          this.MenuData = this.listTable.filter((item) => item.pid == null);
          this.MenuData.forEach((item) => (item.children = []));
          const NewArr = this.listTable.filter((item) => item.pid !== null);

          NewArr.forEach((item) => {
            this.MenuData.filter((i) => {
              if (i.id == item.pid) {
                i.children.push(item);
              }
            });
          });
        }
      });
    },
  },
};
</script>

<style lang="less" scoped>
.custom-tree-node {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.Table {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-top: 2%;
}
.Table-Header {
  display: flex;
  align-items: center;
}
.box-card {
  width: 60%;
}
/deep/.is-leaf {
  text-align: center;
}
</style>  