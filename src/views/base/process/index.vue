<template>
  <div class="app-container">
    <el-row :gutter="20" style="display: flex">
      <!-- 侧边类别树 -->
      <el-col :xs="11" :sm="8" :md="6" :lg="6" :xl="4" style="width: 186px">
        <div class="head_title head-container">
          <div>
            工艺类别
          </div>
          <div class="process-disabled">
            <el-checkbox
              v-model="checked"
              size="mini"
              style="width:100px"
              @change="disabledChange"
            >显示已停用</el-checkbox>
          </div>
        </div>
        <el-tree
          v-loading="loading"
          style="max-height: 60vh;
          padding:5px 0;
          overflow: auto;"
          :data="processTypeData"
          :props="defaultProps"
          :default-expanded-keys="expandArs"
          :default-checked-keys="expandArs"
          accordion
          node-key="id"
          @node-contextmenu="rightClick"
          @node-click="handleNodeClick"
          @node-expand="handelExpand"
          @node-collapse="handleCollapse"
        >
          <!-- 自定义树节点 -->
          <!-- eslint-disable-next-line vue/no-template-shadow -->
          <span slot-scope="{ node, data }" class="slot_tree_node">
            <span>
              {{ node.label }}
            </span>
            <el-tag
              v-show="!data.enabled"
              class="disable_txt"
              type="danger"
              size="mini"
            >已停用</el-tag>
            <!-- <span v-show="data.isEdit">
              <el-input
                :ref="'slotTreeInput' + data.id"
                v-model="node.name"
                class="slot-t-input"
                size="mini"
                :placeholder="node.label"
                @blur.stop="NodeBlur(node, data)"
                @keyup.enter.native="NodeBlur(node, data)"
              />
            </span> -->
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
            <span slot="title">添加类别</span>
          </el-menu-item>
          <el-menu-item index="2" class="menuItem">
            <span slot="title">修改类别</span>
          </el-menu-item>
          <el-menu-item index="3" class="menuItem">
            <span slot="title">启用类别</span>
          </el-menu-item>
          <el-menu-item index="4" class="menuItem">
            <span slot="title">停用类别</span>
          </el-menu-item>
          <el-menu-item v-show="isTopLevel" index="5" class="menuItem">
            <span slot="title">添加顶级类别</span>
          </el-menu-item>
        </el-menu>
      </div>

      <!-- 新增节点弹窗 -->
      <el-dialog
        append-to-body
        :close-on-click-modal="false"
        title="新增工艺类别"
        :visible.sync="typeAddDialog"
        width="30%"
        :inline="true"
      >
        <el-form ref="form" :model="node" :rules="rule">
          <el-form-item
            label="基础工艺"
            prop="groupType"
            style="width:100%"
            label-width="120px"
          >
            <el-select
              v-model="node.groupType"
              size="medium "
              class="grouptype-select"
              placeholder="请选择基础工艺"
              :popper-append-to-body="false"
              :disabled="node.disabled"
            >
              <el-option
                v-for="item in workGroup"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="工艺名称" label-width="120px" prop="name">
            <el-input
              v-model="node.name"
              placeholder="请输入名称"
              style="width:80%"
            />
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="typeAddDialog = false">取 消</el-button>
          <el-button type="primary" @click="addTopNode">确 定</el-button>
        </span>
      </el-dialog>
      <!-- 编辑节点弹窗 -->
      <el-dialog
        append-to-body
        :close-on-click-modal="false"
        title="编辑工艺"
        :visible.sync="editDialog"
        width="30%"
        :inline="true"
      >
        <el-form ref="editform" :model="node" :rules="rule">
          <el-form-item
            label="基础工艺"
            prop="groupType"
            style="width:100%"
            label-width="120px"
          >
            <el-select
              v-model="node.groupType"
              size="medium "
              class="grouptype-select"
              placeholder="请选择基础工艺"
              :popper-append-to-body="false"
              :disabled="node.disabled"
            >
              <el-option
                v-for="item in workGroup"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="工艺名称" label-width="120px" prop="name">
            <el-input
              v-model="node.name"
              placeholder="请输入名称"
              style="width:80%"
            />
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="NodeBlur(0)">取 消</el-button>
          <el-button type="primary" @click="NodeBlur(1)">确 定</el-button>
        </span>
      </el-dialog>

      <!-- 确认停用弹窗 -->
      <el-dialog title="提示" :visible.sync="dialogVisible" width="30%">
        <div class="notify_txt">该类别下存在子类别，停用将影响所有子类别</div>
        <div class="notify_txt">确定停用吗？</div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="sureDisable">确 定</el-button>
        </span>
      </el-dialog>

      <!-- 右侧表格 -->
      <el-col :xs="13" :sm="16" :md="17" :lg="18" :xl="18" style="width: calc(100% - 186px)">
        <rightTable
          :process-type-id="currentId"
          :process-group-type="currentGrouptype"
        />
      </el-col>
    </el-row>
  </div>
</template>

<script>
import crudProcs from '@/api/base/processType'
import { queryPrintType } from '@/api/enum'
import rightTable from './module/table'
import bus from '@/utils/bus'

export default {
  name: 'Process',
  components: { rightTable },
  data() {
    return {
      loading: false,
      node: {
        groupType: null,
        enabled: true,
        id: null,
        leaf: true,
        label: null,
        name: null,
        pid: null,
        sort: 0,
        subCount: 0,
        children: [],
        disabled: false
      },
      rule: {
        name: [{ required: true, message: '请输入类别名称', trigger: 'blur' }],
        groupType: [
          { required: true, message: '请选择工艺类型', trigger: 'blur' }
        ]
      },
      dialogVisible: false,
      typeAddDialog: false,
      editDialog: false,
      nodeId: null,
      // 节点的数据
      DATA: null,
      // 节点的node
      NODE: null,
      rightMenuVisible: false,
      currentId: '',
      currentGrouptype: '',
      processTypeData: [],
      defaultProps: { children: 'children', label: 'name', isLeaf: 'leaf' },
      // 类别树默认展开节点数组
      expandArs: [],
      // 总工艺类型
      workGroup: [],
      // 是否顶级节点
      isTopLevel: false,
      // 是否添加顶级类
      isTop: false,
      // 左侧停用启用
      checked: false
    }
  },
  created() {
    bus.$on('beforeReset', () => (this.currentId = ''))
  },
  destroyed() {
    bus.$off('beforeReset')
  },
  mounted() {
    this.getGroup()
    this.getTreeData()
  },
  methods: {
    // 右键菜单选择
    handleRightSelect(key) {
      key === '5' ? (this.isTop = true) : (this.isTop = false)
      if (key === '1') {
        this.addNode(this.NODE, this.DATA)
        this.menuVisible = false
      } else if (key === '2') {
        this.editNode(this.NODE, this.DATA)
        this.menuVisible = false
      } else if (key === '3') {
        this.enabledNode(this.NODE, this.DATA)
        this.menuVisible = false
      } else if (key === '4') {
        this.disabledNode(this.NODE, this.DATA)
        this.menuVisible = false
      } else if (key === '5') {
        this.addNode(this.NODE, this.DATA)
        this.menuVisible = false
      }
    },

    // 节点被展开事件--主要用于优化用户体验：刷新树后依旧保持节点展开
    handelExpand(data, node) {
      this.expandArs.push(data.id)
    },

    // 节点关闭事件
    handleCollapse(data, node) {
      // 如果要关闭的元素有子元素 并且这些子元素也是打开的 那么将这些子元素的id也从里面清除
      function fn(data) {
        let arr = []
        arr.push(data.id)
        if (data.children && data.children.length > 0) {
          data.children.forEach(item => {
            arr = [...arr, ...fn(item)]
          })
        }
        return arr
      }
      fn(data).forEach(id => {
        this.expandArs = this.expandArs.filter(item => item !== id)
      })
    },

    // 编辑节点名称输入框失焦,调用接口保存信息
    NodeBlur(val) {
      if (val) {
        this.$refs.editform.validate(valid => {
          if (valid) {
            this.loading = true
            crudProcs.edit(this.node).then(res => {
              if (res.success) {
                this.getTreeData()
                this.loading = false
                this.editDialog = false
              } else {
                this.loading = false
              }
            })
          }
        })
      } else {
        this.node.id = null
        this.node.name = null
        this.node.groupType = null
        this.editDialog = false
      }
    },

    enabledNode(node, data) {
      this.loading = true
      crudProcs.enabled(data.id).then(res => {
        if (res.success) {
          this.$message.success('已启用')
          this.getTreeData()
          this.loading = false
        } else {
          this.loading = false
        }
      })
    },

    sureDisable() {
      this.loading = true
      crudProcs.disabled(this.DATA.id).then(res => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.getTreeData()
          this.dialogVisible = false
          this.loading = false
        } else {
          this.loading = false
        }
      })
    },
    // 添加顶级类别
    addTopNode() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          crudProcs.add(this.node).then(res => {
            if (res.success) {
              this.node.disabled = false
              this.getTreeData()
              this.node.name = ''
              this.typeAddDialog = false
            }
          })
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },

    // 新增树节点
    addNode(node, data) {
      if (this.isTop) {
        this.node.groupType = ''
        this.node.disabled = false
        this.node.pid = null
      } else {
        this.node.disabled = true
        const pid = data.id
        this.node.pid = pid
        this.node.groupType = node.data.groupType
      }
      this.node.id = null
      this.node.name = ''
      this.typeAddDialog = true
    },
    // 编辑节点
    editNode(node, data) {
      if (node.data.hasChildren) {
        this.node.disabled = true
      } else {
        node.level === 1
          ? (this.node.disabled = false)
          : (this.node.disabled = true)
      }
      this.editDialog = true
      this.node.groupType = data.groupType
      this.node.name = data.name
      this.node.id = data.id
    },

    // 停用节点
    disabledNode(node, data) {
      if (data.hasChildren) {
        this.dialogVisible = true
      } else {
        this.sureDisable()
      }
    },

    // 右键树节点事件
    rightClick(e, obj, node, self) {
      node.level === 1 ? (this.isTopLevel = true) : (this.isTopLevel = false)
      this.nodeId = obj.id
      this.rightMenuVisible = true
      this.DATA = obj
      this.NODE = node

      document.addEventListener('click', e => {
        this.rightMenuVisible = false
      })
      const menu = this.$refs.rightMenu.$el
      /* 菜单定位基于鼠标点击位置 */
      menu.style.left = e.layerX + 30 + 'px'
      menu.style.top = e.clientY - 100 + 'px'
      menu.style.position = 'absolute' // 为新创建的DIV指定绝对定位
      menu.style.width = 120 + 'px'
    },

    // 点击类别切换  将typeId传给table组件
    handleNodeClick(data) {
      this.rightMenuVisible = false
      this.currentGrouptype = data.groupType
      this.currentId = data.id
    },

    // 直接获取树数据
    async getTreeData() {
      function fn(data) {
        if (data.children && data.children.length > 0) {
          const arr = data.children.filter(item => item.enabled)
          if (arr.length > 0) {
            data.children = arr
            data.children.forEach(item => {
              if (item.children && item.children.length > 0) fn(item)
            })
          } else {
            delete data.children
          }
        }
      }
      const res = await crudProcs.queryProcessTypeTree()
      console.log(res, 'res')

      if (res.success) {
        if (!this.checked) {
          res.data.content = res.data.content.filter(item => item.enabled)
          res.data.content.forEach(item => fn(item))
        }
        this.processTypeData = res.data.content
      }
    },

    // 获取工艺类型
    getGroup() {
      queryPrintType().then(res => {
        const arr = []
        Object.keys(res.data).forEach(item => {
          const obj = {}
          obj.value = item
          obj.label = res.data[item]
          arr.push(obj)
        })
        this.workGroup = arr
      })
    },
    disabledChange() {
      this.getTreeData()
    }
  }
}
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
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
  height: 40px;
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

// 工艺类型
.grouptype-select {
  ::v-deep .el-input__inner {
    height: 32px !important;
  }
}
</style>
