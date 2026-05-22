<template>
  <div class="app-container">
    <el-row :gutter="20">
      <!-- 侧边岗位岗位树 -->
      <el-col :xs="11" :sm="8" :md="7" :lg="4" :xl="4">
        <div class="head_title head-container">
          <div>岗位</div>
          <div class="process-disabled">
            <el-checkbox
              v-model="checked"
              size="mini"
              style="width: 100px"
              @change="disabledChange"
              >显示已停用</el-checkbox
            >
          </div>
        </div>
        <el-tree
          v-loading="loading"
          style="max-height: 76vh; padding: 5px 0; overflow: auto"
          :data="materialTypeData"
          :props="defaultProps"
          :default-expanded-keys="expandArs"
          :expand-on-click-node="false"
          accordion
          node-key="id"
          @node-contextmenu="rightClick"
          @node-click="handleNodeClick"
          @node-expand="handelExpand"
          @node-collapse="handleCollapse"
        >
          <!-- 自定义树节点 -->
          <span slot-scope="{ node, data }" class="slot_tree_node">
            <span>
              {{ node.label }}
            </span>
            <el-tag
              v-show="!data.enabled"
              class="disable_txt"
              type="danger"
              size="mini"
              >已停用</el-tag
            >
          </span>
        </el-tree>
      </el-col>

      <!-- 右键菜单 -->
      <div v-show="rightMenuVisible">
        <el-menu
          ref="rightMenu"
          class="el-menu-vertical"
          active-text-color="#fff"
          text-color="#fff"
          @select="handleRightSelect"
        >
          <el-menu-item index="1" class="menuItem">
            <span slot="title">添加岗位</span>
          </el-menu-item>
          <el-menu-item index="2" class="menuItem">
            <span slot="title">修改岗位</span>
          </el-menu-item>
          <el-menu-item index="3" class="menuItem">
            <span slot="title">启用岗位</span>
          </el-menu-item>
          <el-menu-item index="4" class="menuItem">
            <span slot="title">停用岗位</span>
          </el-menu-item>
        </el-menu>
      </div>

      <!-- 新增编辑节点弹窗 -->
      <el-dialog
        append-to-body
        :close-on-click-modal="false"
        :title="isEdit === '2' ? '编辑岗位' : '新增岗位'"
        :visible.sync="typeAddDialog"
        width="30%"
        :inline="true"
      >
        <el-form ref="form" :model="node" :rules="rule">
          <el-form-item label="岗位名称" label-width="120px" prop="name">
            <el-input
              v-model="node.name"
              placeholder="请输入名称"
              style="width: 80%"
            />
          </el-form-item>
          <el-form-item label="岗位工资" label-width="120px" prop="jobSalary">
            <el-input
              v-model="node.jobSalary"
              placeholder="请输入名称"
              style="width: 80%"
            />
          </el-form-item>
          <el-form-item label="序号" label-width="120px" prop="sort">
            <el-input
              v-model="node.sort"
              placeholder="请输入名称"
              style="width: 80%"
            />
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="typeAddDialog = false">取 消</el-button>
          <el-button type="primary" @click="addTopNode">确 定</el-button>
        </span>
      </el-dialog>

      <!-- 确认停用弹窗 -->
      <el-dialog title="提示" :visible.sync="dialogVisible" width="30%">
        <div class="notify_txt">确定停用吗？</div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="sureDisable">确 定</el-button>
        </span>
      </el-dialog>

      <!-- 右侧表格 -->
      <el-col
        :xs="13"
        :sm="16"
        :md="17"
        :lg="18"
        :xl="18"
        style="height: 2900px"
      >
        <rightTable :type_id="currentId" ref="mychild" />
      </el-col>
    </el-row>
  </div>
</template>

<script>
import * as crudMat from "@/api/warehouse/salaryProject";
import rightTable from "./rightlist";
export default {
  name: "MaterialType",
  components: { rightTable },
  data() {
    return {
      //请求参数
      query: {
        // blurry: '',
        current: 1,
        size: 1000,
      },
      loading: false,
      node: {
        createTime: null,
        updateTime: null,
        enabled: true,
        name: null,
        jobSalary: null,
        sort:null,
      },
      rule: {
        name: [{ required: true, message: "请输入岗位名称", trigger: "blur" }],
        jobSalary: [
          { required: true, message: "请输入岗位工资", trigger: "blur" },
        ],
      },
      dialogVisible: false,
      typeAddDialog: false,
      nodeId: null,
      // 节点的数据
      DATA: null,
      // 节点的node 
      NODE: null,
      rightMenuVisible: false,
      currentId: "",
      materialTypeData: [{ name: "右键添加岗位", enabled: true }], //左边表格数据
      defaultProps: { label: "name" },
      // 岗位树默认展开节点数组
      expandArs: [],
      // 是否编辑
      isEdit: "",
      // 左侧停用启用
      checked: false,
    };
  },
  mounted() {
    // this.getMatTypeTree()
    this.getleft();
  },
  methods: {
    getright() {
      if (this.materialTypeData[0].id != null) {
        var currentId = this.materialTypeData[0].id;
        this.$refs.mychild.thislist(currentId);
      }
    },
    // 右键菜单选择
    handleRightSelect(key) {
      this.isEdit = key;
      this.node.name = null;

      var keys = {
        1: this.addNode,
        2: this.editNode,
        3: this.enableNode,
        4: this.disabledNode,
        5: this.oppenAddDialog,
      };
      var func = keys[key];
      func(this.NODE, this.DATA)
      this.menuVisible = false;
    },

    // 节点被展开事件--主要用于优化用户体验：刷新树后依旧保持节点展开
    handelExpand(data, node) {
      this.expandArs.push(data.id);
    },

    // 节点关闭事件
    handleCollapse(data, node) {
      // 如果要关闭的元素有子元素 并且这些子元素也是打开的 那么将这些子元素的id也从里面清除
      function fn(data) {
        let arr = [];
        arr.push(data.id);
        return arr;
      }
      fn(data).forEach((id) => {
        this.expandArs = this.expandArs.filter((item) => item !== id);
      });
    },
    //启用弹窗
    enableNode(node, data) {
      this.loading = true;
      data.enabled = true;
      crudMat.enabled(data).then((res) => {
        this.getleft();
        this.loading = false;
      });
      // crudMat.enabled(data.id).then(res => {

      // })
    },
    //停用弹窗
    sureDisable() {
      this.loading = true;
      this.DATA.enabled = false;
      crudMat.enabled(this.DATA).then((res) => {
        this.getleft();
        this.loading = false;
      });
      // crudMat.disabled(this.DATA.id).then(res => {
      //   if (res.success) {

      //   }
      // })
    },

    // 打开模态框
    oppenAddDialog() {
      this.node.name = null;
      this.node.jobSalary = null;
      this.node.sort=null
      this.typeAddDialog = true;
    },

    // 添加顶级岗位
    addTopNode() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          if (this.isEdit === "2") {
            this.loading = true;
            //修改
            crudMat.update(this.node).then((res) => {
              this.getleft();
              this.loading = false;
              this.typeAddDialog = false;
            });
          } else {
            this.node.id = null;
            //添加
            crudMat.add(this.node).then((res) => {
              if (res.success) {
                this.getleft();
                this.loading = false;
                this.typeAddDialog = false;
              }
            });
          }
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },

    // 新增树节点
    addNode(node, data) {
      // console.log(node, data);
      this.typeAddDialog = true;
    },

    // 编辑节点
    editNode(node, data) {
      this.node.id = data.id;
      this.node.name = data.name;
      this.node.jobSalary = data.jobSalary;
      this.node.sort=data.sort
      this.node.gmtCreate=data.gmtCreate
      this.typeAddDialog = true;
    },

    // 停用节点
    disabledNode(node, data) {
      this.sureDisable();
    },

    // 右键树节点事件
    rightClick(e, obj, node, self) {
      // 缓存当前节点信息
      this.nodeId = obj.id;
      this.rightMenuVisible = true;
      this.DATA = obj;
      this.NODE = node;
      document.addEventListener("click", (e) => {
        this.rightMenuVisible = false;
      });
      const menu = this.$refs.rightMenu.$el;
      /* 菜单定位基于鼠标点击位置 */
      menu.style.left = e.layerX + 30 + "px";
      menu.style.top = e.clientY - 100 + "px";
      menu.style.position = "absolute"; // 为新创建的DIV指定绝对定位
      menu.style.width = 120 + "px";
    },

    // 点击岗位岗位切换  将typeId传给table组件
    handleNodeClick(data) {
      this.rightMenuVisible = false;
      if (data.id) {
        this.currentId = data.id;
        this.$refs.mychild.thislist(this.currentId);
      }
    },
    //获取左侧数据
    getleft() {
      this.materialTypeData = [];
      crudMat
        .payjobleft(this.query)
        .then((res) => {
          if (res.success) {
            if (res.data.content != null) {
              if (!this.checked) {
                res.data.content.forEach((item) => {
                  if (item.enabled) {
                    this.materialTypeData.push(item);
                  }
                });
              } else {
                this.materialTypeData = res.data.content;
              }

              this.materialTypeData.push({ name: "右键添加岗位", enabled: true });
              this.getright();
            }
          } else {
            this.$message.error("查询失败");
          }
        })
        .catch(() => {});
    },
    disabledChange() {
      this.getleft();
    },
  },
};
</script>

<style lang="scss" scoped>
.notify_txt {
  font-size: 14px;
  height: 20px;
  line-height: 20px;
}
.el-menu-vertical {
  border: 3px solid rgb(84, 92, 100);
  border-radius: 10px;
  z-index: 100;
  i {
    color: #777777;
  }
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
</style>
