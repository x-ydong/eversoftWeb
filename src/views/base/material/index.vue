<template>
  <div class="app-container">
    <el-row :gutter="20" style="display: flex">
      <!-- 侧边物料类别树 -->
      <el-col :xs="11" :sm="8" :md="7" :lg="4" :xl="4" style="width: 186px">
        <div class="head_title head-container">
          <div>
            物料类别
          </div>
          <div class="process-disabled">
            <el-checkbox v-model="checked" size="mini" style="width:100px" @change="disabledChange">显示已停用</el-checkbox>
          </div>
        </div>
        <el-tree v-loading="loading" style="max-height: 76vh;
          padding:5px 0;
          overflow: auto;" :data="materialTypeData" :props="defaultProps" :default-expanded-keys="expandArs"
          :expand-on-click-node="false" accordion node-key="id" @node-contextmenu="rightClick"
          @node-click="handleNodeClick" @node-expand="handelExpand" @node-collapse="handleCollapse">
          <!-- 自定义树节点 -->
          <!-- eslint-disable-next-line vue/no-template-shadow -->
          <span slot-scope="{ node, data }" class="slot_tree_node">
            <span>
              {{ node.label }}
            </span>
            <el-tag v-show="!data.enabled" class="disable_txt" type="danger" size="mini">已停用</el-tag>
            <!-- <span v-show="node.isEdit">
              <el-input
                :ref="'slotTreeInput'+data.id"
                v-model="node.name"
                class="slot-t-input"
                size="mini"
                autofocus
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
        <el-menu ref="rightMenu" class="el-menu-vertical" active-text-color="#fff" text-color="#fff"
          @select="handleRightSelect">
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

      <!-- 新增编辑节点弹窗 -->
      <el-dialog append-to-body :close-on-click-modal="false" :title="isEdit === '2' ? '编辑物料' : '新增物料类别'"
        :visible.sync="typeAddDialog" width="30%" :inline="true">
        <el-form ref="form" :model="node" :rules="rule">
          <el-form-item label="物料类别名称" label-width="120px" prop="name">
            <el-input v-model="node.name" placeholder="请输入名称" style="width:80%" />
          </el-form-item>
          <el-form-item label="物料管理系数" label-width="120px" prop="coefficient">
            <el-input v-model="node.coefficient" placeholder="请输入系数" style="width:80%" type="number" />
          </el-form-item>
          <el-form-item label="变动损耗" label-width="120px" prop="changesLoss">
            <el-input v-model="node.changesLoss" placeholder="请输入系数" style="width:80%" type="number">
              <div slot="suffix">
                <el-tooltip effect="dark" content="%" placement="top-start">
                  <span>%</span>
                </el-tooltip>
              </div>
            </el-input>
          </el-form-item>
          <el-form-item label="固定放损" label-width="120px" prop="fixedPutLoss">
            <el-input v-model="node.fixedPutLoss" placeholder="请输入系数" style="width:80%" type="number" />
          </el-form-item>
          <el-form-item label="成品入库超比例" label-width="120px" prop="finishInStorage">
            <el-input v-model="node.finishInStorage"  style="width:80%" type="number">
               <div slot="suffix">
                <el-tooltip effect="dark" content="%" placement="top-start">
                  <span>%</span>
                </el-tooltip>
              </div>
            </el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="typeAddDialog = false">取 消</el-button>
          <el-button type="primary" @click="addTopNode">确 定</el-button>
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
        <rightTable :type-id="currentId" />
      </el-col>
    </el-row>
  </div>
</template>

<script>
import crudMat from '@/api/base/materialType'
import rightTable from './module/table'
export default {
  name: 'MaterialType',
  components: { rightTable },
  data() {
    return {
      loading: false,
      node: {
        enabled: true,
        id: null,
        leaf: true,
        label: null,
        name: null,
        coefficient: null,
        pid: null,
        sort: 0,
        subCount: 0,
        changesLoss:'',
        fixedPutLoss:'',
        finishInStorage:'',
        children: []
      },
      rule: {
        name: [{ required: true, message: '请输入类别名称', trigger: 'blur' }],
      },
      dialogVisible: false,
      typeAddDialog: false,
      nodeId: null,
      // 节点的数据
      DATA: null,
      // 节点的node
      NODE: null,
      rightMenuVisible: false,
      currentId: '',
      materialTypeData: [],
      defaultProps: { children: 'children', label: 'name', isLeaf: 'leaf' },
      // 类别树默认展开节点数组
      expandArs: [],
      // 是否顶级类
      isTopLevel: false,
      // 是否编辑
      isEdit: '',
      // 左侧停用启用
      checked: false
    }
  },
  mounted() {
    this.getMatTypeTree()
  },
  methods: {
    // 右键菜单选择
    handleRightSelect(key) {
      console.log(key)
      this.isEdit = key
      this.node.id = null
      this.node.name = null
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
        this.oppenAddDialog()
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

    enabledNode(node, data) {
      this.loading = true
      crudMat.enabled(data.id).then(res => {
        if (res.success) {
          this.$message.success('已启用')
          this.getMatTypeTree()
          this.loading = false
        } else {
          this.loading = false
        }
      })
    },

    sureDisable() {
      this.loading = true
      crudMat.disabled(this.DATA.id).then(res => {
        if (res.success) {
          this.$message.success('操作成功！')
          this.getMatTypeTree()
          this.dialogVisible = false
          this.loading = false
        } else {
          this.loading = false
        }
      })
    },

    // 打开模态框
    oppenAddDialog() {
      this.node.pid = null
      this.node.id = null
      this.node.name = null
      this.typeAddDialog = true
    },

    // 添加顶级类别
    addTopNode() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          if (this.isEdit === '2') {
            this.loading = true
            crudMat.edit(this.node).then(res => {
              this.typeAddDialog = false
              this.node.id = null
              this.node.name = null
              if (res.success) {
                this.getMatTypeTree()
                this.loading = false
              } else {
                this.loading = false
              }
            })
          } else {
            crudMat.add(this.node).then(res => {
              if (res.success) {
                this.getMatTypeTree()
                this.node.name = ''
                this.typeAddDialog = false
              }
            })
          }
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },

    // 新增树节点
    addNode(node, data) {
      this.typeAddDialog = true
      const pid = data.id
      this.node.pid = pid
    },

    // 编辑节点
    editNode(node, data) {
      console.log(data)
      this.node.id = data.id
      this.node.name = data.name
      this.node.coefficient = data.coefficient
      this.node.changesLoss = data.changesLoss
      this.node.fixedPutLoss = data.fixedPutLoss
      this.node.finishInStorage = data.finishInStorage
      this.typeAddDialog = true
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
      // 缓存当前节点信息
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

    // 点击物料类别切换  将typeId传给table组件
    handleNodeClick(data) {
      this.rightMenuVisible = false
      this.currentId = data.id
    },

    //   获取物料类型树
    async getMatTypeTree() {
      function fn(data) {
        if (data.children && data.children.length > 0) {
          let arr = data.children.filter(item => item.enabled)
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
      let res = await crudMat.getMatTypeTree()
      if (res.success) {
        if (!this.checked) {
          res.data.content = res.data.content.filter(item => item.enabled)
          res.data.content.forEach(item => fn(item))
        }
        this.materialTypeData = res.data.content
      }
    },
    disabledChange() {
      this.getMatTypeTree()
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
