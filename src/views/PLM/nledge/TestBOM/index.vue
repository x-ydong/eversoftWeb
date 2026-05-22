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
                <span>{{ item.name }} </span>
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
                  style="width: 200px"
                >{{ item.printafterNameList | printaString }}
                </span>
              </el-tooltip>
            </div>
            <div class="unfoldItem">
              <span class="label">部件页数 :</span>
              <span>{{ item.page }} </span>
            </div>
            <div v-if="item.printFace === 0" class="unfoldItem">
              <span class="label">印色 :</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.frontCDesc"
                placement="top-start"
              >
                <span>{{ item.frontCDesc }} </span>
              </el-tooltip>
            </div>
            <template v-else>
              <div class="unfoldItem">
                <span class="label">正面印色 :</span>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="item.frontCDesc"
                  placement="top-start"
                >
                  <span>{{ item.frontCDesc }} </span>
                </el-tooltip>
              </div>
              <div class="unfoldItem">
                <span class="label">反面印色 :</span>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="item.backCDesc"
                  placement="top-start"
                >
                  <span>{{ item.backCDesc }} </span>
                </el-tooltip>
              </div>
            </template>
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
    </el-table>
    <!--分页组件-->
    <pagination />
  </div>
</template>

<script>
import nledgeApi from '@/api/plm/nledge.js'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import request from '@/utils/request'
import pinApi from '@/api/plm/pin.js'
export default {
  name: 'TestDOM',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      url: '/plm/bom/queryAllTest',
      sort: ['id,desc'],
      query: {}
    })
  },
  filters: {
    printaString(arr) {
      return arr.join('→')
    }
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      // 印色
      colorAll: [],
      // 列表头信息
      tableColumn: [],
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
      },
      unfold: [],
      rowData: {},
      // 展开状态
      expands: [],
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
    this.getColor()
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
      this.crud.data.forEach((item, index) => {
        item.index = index
      })
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await nledgeApi.tableCloTest()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    // 请求客户下拉框数据
    async getCustomer() {
      const res = await nledgeApi.getClients()
      if (res.success) {
        this.customers = res.data.content
      }
    },
    // 请求印色数据
    async getColor() {
      const res = await nledgeApi.getColor()
      if (res.success) {
        this.colorAll = res.data.content
        console.log(res.data.content)
      }
    },
    // 展开行绑定唯一key
    getRowKeys(row) {
      return row.index
    },
    // 获取展开列表数据
    async getDetail(row, expandedRows) {
      // 展开关闭判断
      if (expandedRows.length) {
        this.expands = []
        const res = await nledgeApi.getPart(row.projectId)
        if (res.success) {
          this.unfold = res.data.content
          this.unfold.forEach((item) => {
            this.filterColor(item)
          })
        }
        if (row) {
          this.expands.push(row.index)
        }
      } else {
        this.expands = []
      }
    },
    // 展开数据正反印色过滤
    filterColor(row) {
      // 正面印色
      row.frontCDesc = []
      // 反面印色
      row.backCDesc = []
      // 正面印色过滤
      row.frontC.forEach((item) => {
        this.colorAll.some((el) => {
          if (item === el.id) {
            row.frontCDesc.push(el.name)
            return true
          }
        })
      })
      // 反面印色过滤
      row.backC.forEach((item) => {
        this.colorAll.some((el) => {
          if (item === el.id) {
            row.backCDesc.push(el.name)
            return true
          }
        })
      })
      row.frontCDesc = row.frontCDesc.join()
      row.backCDesc = row.backCDesc.join()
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
.demo-table-expand > div {
  span {
    display: block;
    width: 80px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
</style>
