<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" :customers="customers" />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      stripe
      style="width: 100%"
      :row-key="getRowKeys"
      :expand-row-keys="expands"
      @expand-change="getDetail"
      @selection-change="crud.selectionChangeHandler"
    >
      <!-- 展开 -->
      <el-table-column type="expand">
        <template slot-scope="scope">
          <div v-for="item in unfold" :key="item.id" class="unfold">
            <div class="unfoldItem">
              <span class="label">部件名称 :</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.name"
                placement="top-start"
              >
                <span class="value">{{ item.name }} </span>
              </el-tooltip>
            </div>
            <div class="unfoldItem">
              <span class="label">工艺集合 :</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.printafterNameList | printaString"
                placement="top-start"
              >
                <span
                  class="value"
                >{{ item.printafterNameList | printaString }}
                </span>
              </el-tooltip>
            </div>
            <div class="unfoldItem">
              <span class="label">部件页数 :</span>
              <span class="value">{{ item.page }}页 </span>
            </div>
            <div class="unfoldItemBtn">
              <el-popover trigger="click" style="width: 200px">
                <el-select v-model="file" style="width: 200px" @change="fileChange($event,item,scope.row)">
                  <el-option
                    v-for="ele in fileTypeArr"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  />
                </el-select>
                <el-button
                  icon="el-icon-view"
                  slot="reference"
                  size="mini"
                  type="success"
                  @click="file=''"
                >查看</el-button>
              </el-popover>
            </div>
          </div>
        </template>
      </el-table-column>
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与作废   -->
      <el-table-column
        v-permission="['admin', 'test:reject','test:finish']"
        label="操作"
        width="200px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <el-button
            v-permission="['admin', 'test:finish']"
            style="margin-left: 0"
            type="success"
            size="mini"
            :disabled="scope.row.mode === 3"
            @click="stateChange(scope.row)"
          >
            {{ scope.row | filState }}
          </el-button>
          <!-- <el-popover trigger="click" style="width: 200px">
            <el-select v-model="file" style="width: 200px">
              <el-option
                v-for="ele in fileTypeArr"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              />
            </el-select>
            <el-button
              slot="reference"
              size="mini"
              type="success"
            >查看</el-button>
          </el-popover> -->
          <el-dropdown trigger="click" @command="turn($event, scope.row)">
            <el-button
              icon="el-icon-document-remove"
              v-permission="['admin', 'test:reject']"
              :disabled="scope.row.mode != 2"
              class="table_option_btn"
              size="mini"
              plain
              type="danger"
            >驳回
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="ele in turnDownArr"
                :key="ele.value"
                :command="ele.value"
              >
                {{ ele.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <tailForm
      ref="tailForm"
      :tail-form-flag.sync="tailFormFlag"
      :tail-form="tailForm"
      :designers="peopleArr"
    />
  </div>
</template>

<script>
import testApi from '@/api/plm/test.js'
import tailForm from './module/tailForm.vue'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import request from '@/utils/request'
import pinApi from '@/api/plm/pin.js'
export default {
  name: 'PlmModel',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    tailForm
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      url: '/plm/test/queryAll',
      sort: ['id,desc'],
      query: {}
    })
  },
  filters: {
    filState(obj) {
      if (obj.mode === 0) {
        return '开始'
      } else if (obj.mode === 1) {
        return '完成'
      } else {
        return '确认'
      }
    },
    printaString(arr) {
      return arr.join()
    }
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      // 列表头信息
      tableColumn: [],
      // 完成人
      peopleArr: [],
      tailFormFlag: false,
      tailForm: {},
      permission: {
        add: ['admin', 'test:list'],
        edit: ['admin', 'test:list'],
        del: ['admin', 'test:list']
      },
      /* 驳回 */
      turnDownArr: [
        { label: '驳回到开始', value: 'TEST' },
        { label: '驳回到设计', value: 'DESIGN' },
        { label: '驳回到拼版', value: 'PLATE' },
        { label: '驳回到打样', value: 'PROOFING' }
      ],
      rowData: {},
      // 展开状态
      expands: [],
      // 查看文件下拉框
      fileTypeArr: [
        { label: '大版文件', value: 'spell' },
        { label: '大版刀线文件', value: 'dieline' },
        { label: '1-bit-tiff文件', value: 'tiff' },
        { label: 'PPF文件', value: 'ppf' }
      ],
      file: null,
      HYBRID_API: ''
    }
  },
  created() {
    this.getTableColumn()
    this.getCustomer()
    this.getPeople()
    this.getHybridUrl()
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  methods: {
    /* 刷新之后  操作了crud.data的数据 */
    [CRUD.HOOK.afterRefresh](crud, form) {
      this.crud.data.forEach((item) => {
        item.formingNameList = item.formingNameList.join()
      })
    },
    // 请求客户数据
    async getCustomer() {
      const res = await testApi.getClients()
      if (res.success) {
        this.customers = res.data.content
      }
    },
    // 完成人
    async getPeople() {
      const res = await testApi.getAccomplishPeople()
      if (res.success) {
        this.peopleArr = res.data.content
      }
    },
    /* 表单完成 */
    async accomplish(data) {
      const res = await testApi.complete(data)
      if (res.success) {
        this.$message({
          message: '完成成功',
          type: 'success'
        })
        this.crud.refresh()
        this.tailFormFlag = false
      }
    },
    // 获取展开列表数据
    async getDetail(row, expandedRows) {
      // 展开关闭判断
      if (expandedRows.length) {
        this.expands = []
        const res = await testApi.getPart(row.id)
        if (res.success) {
          this.unfold = res.data.content
        }
        if (row) {
          this.expands.push(row.id)
        }
      } else {
        this.expands = []
      }
    },
    getRowKeys(row) {
      return row.id
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await testApi.tableClo()
      if (res.success) {
        // console.log(res)
        this.tableColumn = res.data.content
      }
    },
    // 开始 完成 确认按钮
    async stateChange(obj) {
      let res = null
      if (obj.mode === 0) {
        // console.log(obj.id)
        res = await testApi.begin(obj.id)
      } else if (obj.mode === 1) {
        this.tailFormFlag = true
        res = await testApi.findById(obj.id)
        if (res.success) {
          this.tailForm = res.data.content
          this.tailForm.id = obj.id
        }
      } else {
        res = await testApi.affirm(obj.id)
      }

      if (res.success) {
        this.crud.refresh()
      }
    },
    /* 驳回 */
    async turn(type, obj) {
      const res = await testApi.trun(obj.id, type)
      if (res.success) {
        this.crud.refresh()
      }
    },
    // 查看文件选择
    async fileChange(val, item, row) {
      console.log(val, row)
      const res = await this.ViewFile(val, item, row)
      console.log(res)
      if (res.success) {
        window.open(res.data)
      }
    },
    // 获取对接接口
    async getHybridUrl() {
      const res = await pinApi.getHybrid()
      if (res.success) {
        this.HYBRID_API = res.data.content
      }
    },
    // get对接请求封装
    ViewFile(type, item, row) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/ViewFile?code=${row.code}_${item.id}&gmt_create=${item.gmtCreate}&type=${type}`,
        method: 'get'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.unfold {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  .unfoldItemBtn{
    position: fixed;
    right: 122px;
    z-index: 100;
  }
  .unfoldItem {
    display: flex;
    flex-wrap: nowrap;
    margin-right: 15px;
    line-height: 40px;
    .label{
      color: #606266;
    }
    span {
      display: block;
      width: 80px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
.demo-table-expand {
  padding-left: 50px;
}
</style>
