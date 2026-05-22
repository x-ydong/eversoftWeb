<template>
  <div class="link">
    <el-dialog
      :title="headline"
      :before-close="closeSubMotal"
      append-to-body
      :close-on-click-modal="false"
      :visible.sync="subMotalVisible"
      width="500px"
    >
      <el-button
        style="margin-bottom:15px"
        class="filter-item"
        size="mini"
        icon="el-icon-plus"
        @click="openAddLink"
      >新增</el-button>
      <el-table :data="tableData" border :row-style="rowClass">
        <el-table-column property="label" label="子公司名称" width="300" align="center">
          <template slot-scope="scope">
            <span v-if="!scope.row.isEdit">{{ scope.row.label }}</span>
            <el-select
              v-if="scope.row.isEdit"
              v-model="scope.row.key"
              placeholder="请选择"
              size="mini"
              clearable
              filterable
              :filter-method="
                val => {
                  filter(val, scope.$index);
                }
              "
              @visible-change="val => handleVisibleChange(val, scope.$index)"
              @change="
                val => {
                  handleChange(val, scope.$index);
                }
              "
            >
              <el-option
                v-for="opt in options"
                :key="opt.key"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center">
          <template slot-scope="scope">
            <el-button v-if="scope.row.isEdit" type="text" @click="checkEdit(scope)"> <i class=" el-icon-check" /></el-button>
            <el-button v-if="!scope.row.isEdit" type="text" @click="deleteByParent(scope.row.key)"> <i class=" el-icon-close" /></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import crudCustomer from '@/api/base/customer'
import PinyinMatch from 'pinyin-match'
export default {
  name: 'SubMotal',
  props: {
    subMotalVisible: {
      type: Boolean,
      default: false
    },
    customerId: {
      type: String,
      required: true
    },
    gsname: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      headline: '',
      subForm: {
        id: null,
        code: '',
        name: ''
      },
      rules: {
        label: [
          { required: true, message: '请选择子公司！', trigger: 'change' }
        ]
      },
      //   编辑完点击保存√按钮的时候缓存当前行对象
      currentRow: {},
      tableData: [],
      options: [],
      optionsCopy: []
    }
  },
  mounted: function() {
    this.getOptions()
    this.getTableData(this.customerId)
    this.headline = this.gsname
  },
  methods: {
    // 启用编辑--只能一行一行的改
    toEdit(row) {
      const rst = this.checkIsEdit()
      rst === true ? (this.$message.info('只能同时编辑一项！')) : row.isEdit = true
    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v, index) {
      if (!v && Array.isArray(this.options)) {
        setTimeout(() => {
          this.options = this.optionsCopy
        }, 500)
      }
    },
    /**
     * 表头 select 自定义过滤
     */
    filter(v, index) {
      if (v === null || v === '') {
        this.options = this.optionsCopy
        return
      }
      const options = this.options
      if (Array.isArray(options)) {
        const copy = JSON.parse(
          JSON.stringify(this.optionsCopy)
        )
        this.options = copy.filter(item => {
          // 如果直接包含输入值直接返回true
          if (item.label) {
            if (item.label.toUpperCase().indexOf(v.toUpperCase()) != -1) {
              return true
            }
            // 输入值拼音d
            return PinyinMatch.match(item.label, v)
          }
        })
      }
    },

    // √按钮 保存当前行的修改--需调用新增接口,会刷新当前列表
    checkEdit(scope) {
      // 验证用户是否填写好了数据--如果没有，高亮当前行或者？？？
      if (scope.row.key === '' || scope.row.label === null) {
        // 设置错误标识
        this.$set(scope.row, 'error', true)
        // 设置行号
        this.$set(scope.row, 'index', scope.$index)
        this.currentRow = scope.row
        this.$message.warning('请填写完整信息！')
        return
      } else {
        if (scope.row.key === this.customerId) {
          this.$message.warning('不能选择母公司本身作为子公司')
          return false
        }
        const param = { id: scope.row.key, parentId: this.customerId }
        this.saveByParent(param)
      }
    },

    // 检查是否有编辑状态的行
    checkIsEdit() {
      const rst = this.tableData.some(item => {
        if (item.isEdit === true) { return true }
      })
      return rst
    },

    // 通知父组件关闭模态框
    closeSubMotal() {
      this.$parent.closeSubMotal()
    },

    // 获取客户下拉框数据
    getOptions() {
      crudCustomer.getCustomers().then(res => {
        if (res.success) {
          this.options = res.data.content
          this.optionsCopy = JSON.parse(JSON.stringify(this.options))
        }
      })
    },

    // 获取全部子公司的列表
    getTableData(id) {
      crudCustomer.subCustomer(id).then(res => {
        if (res.success) {
          this.tableData = res.data.content
        }
      })
    },

    // 删除指定的子公司
    deleteByParent(subid) {
      crudCustomer.deleteByParent(subid).then(res => {
        if (res.success) {
          this.getTableData(this.customerId)
          this.$message.success('删除成功')
        }
      })
    },

    // 保存指定公司的子公司
    saveByParent(params) {
      crudCustomer.saveByParent(params).then(res => {
        if (res.success) {
          this.getTableData(this.customerId)
          this.$message.success('保存成功')
        }
      })
    },

    // 通过父组件添加新增的临时行数据
    openAddLink() {
      const rst = this.checkIsEdit()
      rst === true ? (this.$message.info('请先保存已编辑的数据！')) : this.addNewSub()
    },

    handleChange(val, index) {
      const item = this.options.find(item => item.key === val)
      item.isEdit = true
      Object.keys(item).forEach(key => {
        this.$set(this.tableData[index], key, item[key])
      })
    },

    addNewSub() {
      const item = {
        key: null,
        value: null,
        label: null,
        name: null,
        isEdit: true
      }
      this.tableData.push(item)
    },

    // 当前行样式回调--rowIndex:每一行的索引  根据currentRow中设置的标识去高亮行
    rowClass({ row, rowIndex }) {
      if (this.currentRow.error && rowIndex === this.currentRow.index) {
        return { 'background': '#ee5d084a' }
      }
      return ''
    }

  }
}
</script>

<style>

</style>
