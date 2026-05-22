<template>
  <div class="link">
    <el-dialog title="提示" :before-close="closeMotal" append-to-body :close-on-click-modal="false"
      :visible.sync="addressMotalVisible" width="700px">
      <el-button style="margin-bottom:15px" class="filter-item" size="mini" icon="el-icon-plus" @click="openAddLink">新增
      </el-button>
      <el-table :data="address" border :row-style="rowClass" height="400">
        <el-table-column property="address" label="地址" width="400" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.isEdit == false">{{ scope.row.address }}</span>
            <el-input v-else v-model="scope.row.address" />
          </template>
        </el-table-column>
				<el-table-column property="km" label="公里" width="100" align="center">
				  <template slot-scope="scope">
				    <span v-if="scope.row.isEdit == false">{{ scope.row.km }}</span>
				    <el-input v-else v-model="scope.row.km" />
				  </template>
				</el-table-column>
        <el-table-column label="编辑" align="center">
          <template slot-scope="scope">
            <el-button v-if="scope.row.isEdit == false" type="text" @click="toEdit(scope.row)"> <i
                class=" el-icon-edit" /></el-button>
            <el-button v-if="scope.row.isEdit" type="text" @click="checkEdit(scope)"> <i class=" el-icon-check" />
            </el-button>
            <el-button v-if="scope.row.isEdit && scope.row.del" type="text" @click="delItem(scope.row, scope.$index)"> <i
                class=" el-icon-close" /></el-button>
            <el-button v-if="scope.row.isEdit == false" type="text" @click="delAddress(scope.row.id)"> <i
                class=" el-icon-close" /></el-button>
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveLink">保存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import crudCustomer from '@/api/base/customer'
export default {
  name: 'LinkMotal',
  props: {
    addressMotalVisible: {
      type: Boolean,
      default: false
    },
    address: {
      type: Array,
      required: true
    },
    customerId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      linkForm: {
        id: null,
        address: '',
        km:0,
        customerId: '',
        friendType: 0
      },
      delid: {
        id: '',
      },
      linkDialogVisable: false,
      rules: {
        address: [
          { required: true, message: '请填写完整地址！', trigger: 'blur' }
        ],
        km: [
          { required: true, message: '请填写完整公里数！', trigger: 'blur' }
        ]
      },
      //   编辑完点击保存√按钮的时候缓存当前行对象
      currentRow: {}
    }
  },
  methods: {
    // 启用编辑--只能一行一行的改
    toEdit(row) {
      const rst = this.checkIsEdit()
      rst === true ? (this.$message.info('只能同时编辑一项！')) : row.isEdit = true
    },

    // √按钮 保存当前行的修改--需调用新增接口,会刷新当前列表
    checkEdit(scope) {
			console.log(scope,'33333')
      // 验证用户是否填写好了数据--如果没有，高亮当前行或者？？？
      if (scope.row.km === '' || scope.row.km === null || scope.row.address === '' || scope.row.address === null) {
        // 设置错误标识
        this.$set(scope.row, 'error', true)
        // 设置行号
        this.$set(scope.row, 'index', scope.$index)
        this.currentRow = scope.row
        this.$message.warning('请填写完整信息！')
        return
      } else {
        this.linkForm.customerId = this.customerId
        this.linkForm.address = scope.row.address
        this.linkForm.km = scope.row.km
        this.linkForm.id = scope.row.id
				this.doAddPort()
        // 根据是否有临时行标识选择新增/修改操作
        // scope.row.del ? this.doAddPort() : (this.doEditPort(), this.linkForm.id = scope.row.id)
      }
    },

    // ×按钮 删除当前新增的临时行--不需要接口
    delItem(row, index) {
      // 需用通过父组件中的方法去删除
      this.$parent.delAddress(index)
    },

    checkIsEdit() {
      const rst = this.address.some(item => {
        if (item.isEdit === true) { return true }
      })
      return rst
    },

    // 保存当前联系人列表--验证每一行的isEdit是否关闭为false  或者筛选掉临时新增的空数据的行.....
    saveLink() {
      const rst = this.checkIsEdit()
      rst === true ? (this.$message.info('请先保存已编辑的数据！')) : this.closeMotal()
    },

    // 通知父组件关闭模态框
    closeMotal() {
      this.$parent.closeMotal()
    },

    // 修改借口
    doEditPort() {
      crudCustomer.editLink(this.linkForm).then(res => {
        if (res.success) {
          this.$message.success('信息已更新！')
          this.$parent.getAddress(this.customerId)
        }
      })
    },

    //删除
    delAddress(id) {
      crudCustomer.addressKmDelete(id).then(res => {
        if (res.success) {
          this.$message.success('信息已删除！')
          this.$parent.getAddress(this.customerId)
        }
      })
    },

    // 调用新增借口
    doAddPort() {
			console.log(this.linkForm)
			// return
      crudCustomer.addressKmSave(this.linkForm).then(res => {
        if (res.success) {
          this.$message.success('已添加！')
          this.$parent.getAddress(this.customerId)
        }
      })
    },

    // 通过父组件添加新增的临时行数据
    openAddLink() {
			// this.$parent.addNewAdress()
      const rst = this.checkIsEdit()
      rst === true ? (this.$message.info('请先保存已编辑的数据！')) : this.$parent.addNewAdress()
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
