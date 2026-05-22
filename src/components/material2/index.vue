<template>
  <!-- 选择物料 -->
  <div class="material">
    <el-row class="main">
      <el-col :span="8" class="left">
        <div class="panel">
          <el-tree
            :data="treeData"
            :props="defaultProps"
            show-checkbox
            @node-click="handleNodeClick"
          />
        </div>
      </el-col>
      <el-col :span="16" class="right">
        <div class="panel">
          <div class="search">
            <div class="label">物料列表</div>
            <el-select style="width:120px;" v-model="query.brandId" clearable placeholder="品牌">
              <el-option v-for="item in brands" :key="item.id" :label="item.name" :value="item.id">
              </el-option>
            </el-select>
            <el-input
              v-model.trim="query.measurement"
              placeholder="规格"
              class="input-with-select"
              clearable
              style="width:120px;"
              @keyup.enter.native="search"
            />
            <el-input
              v-model.trim="query.weight"
              placeholder="克重"
              oninput = 'value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [""])[0]'
              class="input-with-select"
              clearable
              style="width:120px;"
              @keyup.enter.native="search"
            />
            <el-input
              v-model.trim="query.blurry"
              placeholder="请输入内容"
              class="input-with-select"
              clearable
              style="width:180px;"
              @keyup.enter.native="search"
            >
              <el-button slot="append" icon="el-icon-search" @click="search" />
            </el-input>
            <el-button
              icon="el-icon-refresh"
              class="refresh"
              type="info"
              size="mini"
              plain
              @click="refresh"
            />
            <el-button
              type="info"
              plain
              size="mini"
              @click="showForm = true"
            >新增物料</el-button>
          </div>
          <el-table
            v-loading="loading"
            :default-sort="{ prop: 'code', prop: 'size', prop: 'name' }"
            :header-cell-style="{
              backgroundColor: '#ececec',
              borderRight: '1px solid #ccc'
            }"
            :header-row-style="{ backgroundColor: '#ececec' }"
            :data="tabelData"
            height="250"
            style="width: 100%"
            border
          >
            <el-table-column
              align="center"
              label="物品编号"
              sortable
              prop="code"
            />
            <el-table-column align="center" label="物品名称" prop="name" />
            <el-table-column label="规格" align="right" prop="size" sortable />
            <el-table-column sortable label="克重" prop="weight" />
            <el-table-column align="center" label="单位" prop="unit" />
            <el-table-column align="center" label="勾选" width="50" prop="code">
              <template slot-scope="scope">
                <i
                  class="el-icon-check duigou"
                  :class="{ 'selected-color': handleColor(scope.row) }"
                  @click="selected(scope)"
                />
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            :current-page="query.current"
            :page-sizes="[10, 20, 30, 40, 50, 100]"
            :page-size="query.size"
            layout="total, sizes, prev, pager, next"
            :total="query.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-col>
    </el-row>

    <div v-if="multiple" class="block">
      <el-row class="select-list">
        <el-col class="txt" :span="1">
          <div>
            <div>
              选中列表
            </div>
          </div>
        </el-col>
        <el-col :span="23">
          <el-table
            class="selected-table"
            :data="selectedList"
            :header-cell-style="{
              backgroundColor: '#ececec',
              borderRight: '1px solid #ccc'
            }"
            :header-row-style="{ backgroundColor: '#ececec' }"
            height="250"
            style="width: 100%"
            border
          >
            <el-table-column align="center" label="物品编号" prop="code" />
            <el-table-column align="center" label="物品名称" prop="name" />
            <el-table-column label="规格" align="right" prop="size" />
            <el-table-column label="克重" prop="weight" />
            <el-table-column align="center" label="单位" prop="unit" />
            <el-table-column align="center" label="删除" width="50" prop="code">
              <template slot-scope="scope">
                <span @click="cancel(scope)">❌</span>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <div class="bottom">
        <el-button type="info" plain size="mini" @click="exit"> 取消</el-button>
        <el-button type="info" plain size="mini" @click="submit">
          确定</el-button>
      </div>
    </div>
    <!-- 表单 -->
    <el-dialog
      append-to-body
      :visible.sync="showForm"
      title="新增物料"
      width="500px"
    >
      <el-form
        ref="form"
        :inline="true"
        :model="form"
        :rules="rules"
        size="small"
        label-width="150px"
      >
        <el-form-item label="物料编号" prop="code">
          <el-input v-model="form.code" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="基础类型" prop="sysMaterialType">
          <el-select
            v-model="form.sysMaterialType"
            placeholder="请选择"
            style="width: 200px;"
          >
            <el-option
              v-for="item in sysMaterialTypes"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料类型" prop="typeId">
          <treeselect
            ref="typesel"
            v-model="form.typeId"
            :options="materialTypes"
            style="width: 200px"
            placeholder="选择类型"
          />
        </el-form-item>
        <el-form-item label="克重" prop="weight">
          <el-input v-model="form.weight" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="品牌" prop="brandId">
          <el-select
            ref="brandSelect"
            v-model="form.brandId"
            placeholder="请选择"
            style="width: 200px;"
          >
            <el-option
              v-for="item in brands"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料名称" prop="name">
          <el-input v-model="form.name" style="width: 200px;" />
          <el-tooltip
            class="item"
            effect="dark"
            content="自动取名：需要物料类型、克重、品牌"
            placement="top-start"
          >
            <el-button
              style="margin-left:10px"
              type="text"
              @click="autoComplete"
            ><i
              class="el-icon-edit"
            /></el-button>
          </el-tooltip>
        </el-form-item>
        <el-form-item label="等级" prop="levelId">
          <el-select
            v-model="form.levelId"
            placeholder="请选择"
            style="width: 200px;"
          >
            <el-option
              v-for="item in levels"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="尺寸" prop="size">
          <el-input v-model="form.size" style="width: 200px;" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" style="width: 200px;" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="text" @click="showForm = false">
          取消
        </el-button>
        <el-button :loading="loading" type="primary" @click="submitForm">
          确认
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'
import qs from 'qs'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import crudMat, { getMatTypeTree } from '@/api/base/materialType'
import crudMaterial from '@/api/base/material'
import EnumInterface from '@/api/enum'
export default {
  name: 'Material',
  components: { Treeselect },
  props: {
    multiple: {
      // 单/多选
      type: Boolean,
      default: true
    },
    fatherMaterial: {
      // 父组件已有的物料
      type: Array,
      default() {
        return []
      }
    },
    materialType: {
      // 父组件需要的基础类型
      type: Array,
      default() {
        return []
      }
    },
    searchMsg: {
      type: String,
      default: ''
    }
  },
  // 保存初始参数 刷新时候用
  initQuery: {},
  data() {
    const validWeight = (rules, value, callback) => {
      const reg = /^[1-9][0-9]*$/
      if (value === null || value === '') {
        return callback()
      } else if (!reg.test(Number(value))) {
        return callback(new Error('克重必须为正整数'))
      } else {
        this.form.weight = new Number(value)
        return callback()
      }
    }
    return {
      loading: false,
      treeData: [],
      tabelData: [],
      selectedList: [],
      defaultProps: {
        children: 'children',
        label: 'label',
        disabled: 'enabled'
      },
      // 物料请求参数
      query: {
        brandId: null,
        weight: null,
        measurement: null,
        blurry: '',
        current: 1,
        size: 10,
        total: 0,
        typeId: '',
        sort: [],
        enabled: true
      },
      // 显隐表单
      showForm: false,
      // 物料
      materialTypes: [],
      // 基础物料类型
      sysMaterialTypes: [],
      // 物料等级
      levels: [],
      // 物料品牌
      brands: [],
      form: {
        id: null,
        code: '',
        name: '',
        brandId: '', // 品牌id
        levelId: '', // 等级id
        size: '',
        sysMaterialType: '', // 基础类型
        typeId: null, // 物料类型
        enabled: true,
        unit: '', // 单位
        weight: '' // 克重
      },
      rules: {
        name: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
        size: [{ required: true, message: '请输入尺寸', trigger: 'blur' }],
        brandId: [{ required: true, message: '请选择品牌', trigger: 'blur' }],
        typeId: [
          { required: true, message: '请选择物料类型', trigger: 'blur' }
        ],
        sysMaterialType: [
          { required: true, message: '请选择物料类型', trigger: 'blur' }
        ],
        weight: [{ validator: validWeight, trigger: 'blur' }]
      }
    }
  },
  watch: {
    fatherMaterial: {
      handler(newval, oldval) {
        this.selectedList = JSON.parse(JSON.stringify(newval))
      },
      immediate: true
    },
    searchMsg(val) {
      this.query.blurry = val
    }
  },
  mounted() {
    // 初始参数保留下来
    Object.assign(this.$options.initQuery, this.query)
    this.searchMsg ? (this.query.blurry = this.searchMsg) : ''
    this.getMatTypeTree()
    this.getMaterialSysType()
    this.getMaterialLvs()
    this.getMaterialBrands()
    this.loadTypes()
    console.log(this.materialType)
  },
  methods: {
    // 点击类型树
    handleNodeClick(data) {
      if (data.enabled) {
        return
      }
      this.query.typeId = data.id
      this.loading = true
      this.getMaterial()
    },
    // 获取类型树
    async getMatTypeTree() {
      let res = ''
      if (this.materialType.length > 0) {
        res = await crudMat.getMaterialBybase(this.materialType)
      } else {
        res = await getMatTypeTree()
      }
      if (res.success) {
        console.log(res.data.content,'/');
        this.treeData = this.handleEnabled(res.data.content)
        for (var i = 0; i <= this.treeData.length - 1; i++) {
          if (!this.treeData[i].enabled) {
            this.query.typeId = this.treeData[i].pid || this.treeData[i].id
            this.loading = true
            this.getMaterial()
            return
          }
        }
      }
    },
    // 搜索
    search() {
      if (!this.query.blurry) return
      this.loading = true
      this.getMaterial()
    },
    // 刷新
    refresh() {
      const id = this.query.typeId
      Object.assign(this.query, this.$options.initQuery)
      this.query.typeId = id
      this.loading = true
      this.getMaterial()
    },
    // 改变enabled
    handleEnabled(data) {
      const arr = data.filter(item => item.enabled)
      arr.forEach(item => {
        item.enabled = !item.enabled
        if (item.children && item.children.length > 0) {
          this.handleEnabled(item.children)
        }
      })
      return arr
    },
    // 获取物料
    async getMaterial() {
      const res = await request({
        url: `/base/material?${qs.stringify(this.query, { indices: false })}`,
        method: 'get'
      })

      if (res.success) {
        this.loading = false
        this.query.total = res.data.totalElements
        this.tabelData = res.data.content
      }
    },
    // 选中物料
    selected({ row }) {
      if (!this.multiple) {
        this.$emit('reception', row)
        return
      }
      row.materialId = row.id
      const res = this.selectedList.find(item => item.materialId === row.id)
      if (res) {
        this.$message({
          message: '该物料已经存在！',
          type: 'warning'
        })
      } else {
        this.selectedList.unshift(row)
      }
    },
    // 删除物料
    cancel({ row }) {
      this.selectedList = this.selectedList.filter(
        item => item.materialId !== row.materialId
      )
    },
    // 页面参数变化
    handleSizeChange(val) {
      this.query.size = val
      this.loading = true
      this.getMaterial()
    },
    handleCurrentChange(val) {
      this.query.current = val
      this.loading = true
      this.getMaterial()
    },
    // 处理选中的颜色
    handleColor(row) {
      const res = this.selectedList.find(item => item.materialId === row.id)
      return !!res
    },
    // 取消
    exit() {
      this.selectedList = []
      this.$emit('reception')
    },
    // 确定
    submit() {
      if (this.selectedList.length > 0) {
        this.$emit('reception', this.selectedList)
        this.selectedList = []
      } else {
        this.$message({
          message: '还未选择物料',
          type: 'warning'
        })
      }
    },
    // 获取物料基础类别
    async getMaterialSysType() {
      const res = await EnumInterface.queryMaterialType()
      if (res.success) {
        const e = res.data
        const list = []
        // 拆分枚举，拼接成数组
        for (const key in e) {
          const obj = {}
          obj.id = key
          obj.name = e[key]
          list.push(obj)
        }
        this.sysMaterialTypes = list
      }
    },
    // 获取物料等级
    async getMaterialLvs() {
      const res = await crudMaterial.materialLevel()
      if (res.success) {
        this.levels = res.data.content
      }
    },

    // 获取物料品牌
    async getMaterialBrands() {
      const res = await crudMaterial.materialBrand()
      if (res.success) {
        this.brands = res.data.content
      }
    },
    // 自动取名
    autoComplete() {
      if (!this.form.weight || !this.form.brandId || !this.form.typeId) return
      this.form.name =
        this.form.weight +
        'g' +
        this.$refs.brandSelect.selected.currentLabel +
        this.$refs.typesel.selectedNodes[0].label
    },
    // 获取物料类型树
    async loadTypes() {
      const res = await crudMat.queryMatType()
      if (res.success) {
        this.materialTypes = res.data.content
        this.materialTypes.forEach(item => this.loadSupTypes(item))
      }
    },
    loadSupTypes(data) {
      const _that = this
      async function fn(data) {
        data.isDisabled = !data.enabled
        if (data.hasChildren) {
          _that.$set(data, 'children', [])
          const res = await crudMat.queryMatType({ pid: data.id })
          if (res.success) {
            data.children = res.data.content
            data.children.forEach(item => fn(item))
          }
        }
      }
      fn(data)
    },
    // 提交表单
    submitForm() {
      this.$refs.form.validate(async(flag, msg) => {
        if (!flag) return
        const res = await crudMaterial.add(this.form)
        if (res.success) {
          this.showForm = false
          this.$message({
            message: '新增成功',
            type: 'success',
            duration: 1000
          })
          this.$refs.form.resetFields()
          this.getMatTypeTree()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.material {
  ::v-deep .el-checkbox__inner {
    display: none;
  }
  .main {
    height: 332px;
    display: flex;
    .left {
      flex: 1;
      padding: 5px;
      background-color: #efefef;
      border: 1px solid #cccccc;
      overflow: scroll;
      .panel {
        height: 100%;
        background-color: #f9f9fb;
      }
    }
    .right {
      flex: 3;
      background-color: #efefef;
      margin-left: 5px;
      padding: 5px;
      border: 1px solid #cccccc;
      .panel {
        background-color: #f9f9fb;

        height: 100%;
        .search {
          padding: 5px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          .label {
            width: 80px;
          }
          .el-button.refresh {
            margin-left: 5px;
            height: 30px;
          }
        }
        .duigou {
          display: block;
          width: 100%;
          height: 100%;
          font-size: 20px;
        }
        .el-pagination {
          background-color: #fff;
        }
      }
    }
  }
  .select-list {
    padding: 5px;
    border: 1px solid #cccccc;
    background-color: #efefef;
    display: flex;
    align-items: center;
    .txt {
      div:first-child {
        background-color: #ffffff;
        height: 250px;
        display: flex;
        align-items: center;
        justify-content: center;
        div:first-child {
          width: 20px;
          font-weight: bold;
        }
      }
    }
  }
  .bottom {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 5px;
  }
}
.selected-color {
  font-size: 16px;
  font-weight: bold;
  color: #67c23a;
}
</style>
