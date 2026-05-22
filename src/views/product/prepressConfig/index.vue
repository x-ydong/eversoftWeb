<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tables" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      row-key="id"
      :expand-row-keys="expandedRows"
      :data="crud.data"
      style="width: 100%"
      @selection-change="crud.selectionChangeHandler"
      @expand-change="exChange"
    >
      <el-table-column type="expand">
        <template slot-scope="props">
          <div class="expandDiv">
            <el-form
              :model="readonlyForm"
              size="small"
              label-width="100px"
              inline
            >
              <el-form-item label="方案名称" prop="name">
                <el-input v-model="readonlyForm.name" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="陷印距离" prop="trappingDistance">
                <el-input v-model="readonlyForm.trappingDistance" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="输出精度" prop="resolution">
                <el-input v-model="readonlyForm.resolution" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="版材咬口" prop="plateGripper">
                <el-input v-model="readonlyForm.plateGripper" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="网点形状" prop="screenDots">
                <el-input v-model="readonlyForm.screenDots" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="纸张咬口" prop="paperGripper">
                <el-input v-model="readonlyForm.paperGripper" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="制版曲线" prop="ripCurve">
                <el-input v-model="readonlyForm.ripCurve" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="大版标记" prop="plateMarks">
                <el-input v-model="readonlyForm.plateMarks" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="报告单模板" prop="markName">
                <el-input v-model="readonlyForm.markName" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="拼版尺寸" prop="platev">
                <el-input v-model="readonlyForm.platev" readonly style="width: 88px" />
                <span style="padding:0 2.9px;font-size:20px;vertical-align: middle;">*</span>
                <el-input v-model="readonlyForm.plateh" readonly style="width: 88px" />
              </el-form-item>
              <el-form-item label="侧控条" prop="colorBar">
                <el-input v-model="readonlyForm.colorBar" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="油墨色序" prop="separations">
                <el-input v-model="readonlyForm.separations" readonly style="width: 200px" />
              </el-form-item>
              <el-form-item label="刀线名称" prop="cutOffLine">
                <el-input v-model="readonlyForm.cutOffLine" readonly style="width: 200px" />
              </el-form-item>
            </el-form>
          </div>
        </template>
      </el-table-column>
      <template v-for="(item, index) in tables">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
        >
          <template slot-scope="scope">
            <span v-if="item.field==='state'">
              <el-switch
                v-model="scope.row[scope.column.property]"
                active-color="#13ce66"
                inactive-color="#ff4949"
                @change="stateChange(scope.row)"
              />
            </span>
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        label="操作"
        width="120px"
        align="center"
        fixed="right"
      >
        <!-- 编辑图标按钮 -->
        <template slot-scope="scope">
          <udOperation
            :data="scope.row"
            :show-del="false"
            :permission="permission"
          />
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm ref="modelForm" />
    <readOnlyForm ref="readOnlyForm" />
  </div>
</template>

<script>
import crudLine from '@/api/plan/line'
import prepressConfigApi from '@/api/prepressConfig'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'
import readOnlyForm from './module/readOnlyForm.vue'

export default {
  name: 'Plan',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    udOperation,
    readOnlyForm
  },
  cruds() {
    return CRUD({
      // 标题
      title: '印前自动化配置方案',
      // 请求数据的url
      url: '/mes/prepress-auto-plan/queryAll',
      // 排序规则，默认 id 降序， 支持多字段排序 ['id,desc', 'createTime,asc']
      sort: ['id,desc'],
      // crud方法
      crudMethod: { ...crudLine },
      // 待查询的对象
      query: {
        enabled: 1
      }
    })
  },
  // crud主页
  mixins: [presenter()],
  data() {
    return {
      // 已展开的行
      expandedRows: [],
      // 表格数据
      tables: [],
      permission: {
        add: ['admin', 'qctask:add'],
        edit: ['admin', 'qctask:add'],
        del: ['admin', 'qctask:del']
      },
      readonlyForm: {
        colorBar: '',
        cutOffLine: '',
        gmtCreate: '',
        gmtModified: '',
        id: '',
        markName: '',
        name: '',
        paperGripper: null,
        plateGripper: null,
        plateMarks: '',
        plateh: null,
        platev: null,
        resolution: '',
        ripCurve: '',
        screenDots: '',
        separations: [],
        trappingDistance: null
      }
    }
  },
  created() {
    this.getColumn()
    // 主页的按钮
    this.crud.optShow = {
      add: true,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  methods: {
    [CRUD.HOOK.afterSubmit](crud, form) {
      if (this.expandedRows.length > 0) {
        this.queryDetail(this.expandedRows[0])
      }
      this.$forceUpdate()
    },

    [CRUD.HOOK.beforeToEdit](crud, form) {
      this.expandedRows = []
      prepressConfigApi.getDetails(form.id).then((res) => {
        if (res.success) {
          this.form = res.data.content
        }
      })
    },
    // 展开行展开事件--接口查询
    exChange(row, expandedRows) {
      // this.$refs.readOnlyForm.getDetails(row.id)
      if (expandedRows.length > 1) {
        // 在只能展开一行的情况下判断当前行是否展开
        expandedRows.shift()
      }
      if (expandedRows.length) {
        // 表格只能展开一行
        this.expandedRows = []
        if (row) {
          this.expandedRows.push(row.id)
        }
      } else {
        this.expandedRows = []
      }
      if (expandedRows.length === 1) {
        // 展开一行就请求一遍
        this.queryDetail(row.id)
      }
    },
    // 点击展开按钮展开下面的数据
    queryDetail(id) {
      prepressConfigApi.getDetails(id).then((res) => {
        if (res.success) {
          this.readonlyForm = res.data.content
        }
      })
    },
    // 获取表格列配置数据
    getColumn() {
      prepressConfigApi.getConfig().then((res) => {
        if (res.success) {
          this.tables = res.data.content
        }
      })
    },
    // 禁用启用
    stateChange(row) {
      this.$confirm(`此操作将${!row.state ? '禁用' : '启用'}该配置, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        const res = await prepressConfigApi.stateChange(row.id, row.state)
        if (res.success) {
          this.$message({
            type: 'success',
            message: `${!row.state ? '禁用' : '启用'}成功`
          })
        }
      }).catch(() => {
        row.state = !row.state
        this.$message({
          type: 'info',
          message: `已取消${row.state ? '禁用' : '启用'}`
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.expandDiv{
  padding: 30px 0 15px;
  border: 2px solid #ccc;
}
</style>
 <style lang="scss" scoped>

</style>

