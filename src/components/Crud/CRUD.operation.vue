<template>
  <div class="crud-opts">
    <span class="crud-opts-left">
      <!--左侧插槽-->
      <slot name="left" />
      <el-button
        v-if="crud.optShow.add"
        v-permission="permission.add"
        class="filter-item"
        size="mini"
        type="primary"
        icon="el-icon-plus"
        @click="crud.toAdd"
      >
        新增
      </el-button>
      <!-- 工单下拉新增 -->
      <el-popover
        v-model="showPopover"
        placement="bottom"
        width="140"
        trigger="click"
        @show="showSheetType"
      >
        <ul>
          <li
            v-for="(item, index) in sheetList"
            :key="index"
            class="curd_type_list_item flex_column"
            @click="addSheet(item)"
          >
            {{ item.label }}
          </li>
        </ul>
        <el-button
          v-if="specialBtn"
          slot="reference"
          size="mini"
          type="primary"
          icon="el-icon-plus"
        >新增</el-button>
      </el-popover>

      <el-button
        v-if="crud.optShow.edit"
        v-permission="permission.edit"
        class="filter-item"
        size="mini"
        type="success"
        icon="el-icon-edit"
        :disabled="crud.selections.length !== 1"
        @click="crud.toEdit(crud.selections[0])"
      >
        修改
      </el-button>
      <el-button
        v-if="crud.optShow.del"
        slot="reference"
        v-permission="permission.del"
        class="filter-item"
        type="danger"
        icon="el-icon-delete"
        size="mini"
        :loading="crud.delAllLoading"
        :disabled="crud.selections.length === 0"
        @click="toDelete(crud.selections)"
      >
        删除
      </el-button>
      <el-button
        v-if="crud.optShow.download"
        :loading="crud.downloadLoading"
        class="filter-item"
        size="mini"
        type="warning"
        icon="el-icon-download"
        @click="crud.doExport"
      >导出</el-button>
      <el-upload
        class="file_upload"
        :action="baseUrl + '/' + crud.url + '/importExcel'"
        :file-list="fileList"
        :headers="headers"
        :show-file-list="false"
        :on-success="uploadSuccess"
        :http-request="customUpload"
        :before-upload="beforeAvatarUpload"
        :on-error="uploadError"
      >
        <el-button
          v-if="crud.optShow.upload"
          :loading="crud.importLoading"
          class="filter-item"
          size="mini"
          type="info"
          icon="el-icon-upload2"
        >导入</el-button>
      </el-upload>
      <!--右侧-->
      <slot name="right" />
    </span>
    <!-- <el-button-group v-if="showRightBtn" class="crud-opts-right">
      <div class="slotClass"><slot name="planTableColumn" /></div>
      <el-button
        size="mini"
        plain
        type="info"
        icon="el-icon-search"
        @click="toggleSearch()"
      />
      <el-button size="mini" icon="el-icon-refresh" @click="crud.refresh()" /> -->
      <!--  <el-popover
        placement="bottom-end"
        width="150"
        trigger="click"
      >
        <el-button
          slot="reference"
          size="mini"
          icon="el-icon-s-grid"
        >
          <i
            class="fa fa-caret-down"
            aria-hidden="true"
          />
        </el-button>
        <el-checkbox
          v-model="allColumnsSelected"
          :indeterminate="allColumnsSelectedIndeterminate"
          @change="handleCheckAllChange"
        >
          全选
        </el-checkbox>
        <el-checkbox
          v-for="item in tableColumns"
          :key="item.property"
          v-model="item.visible"
          @change="handleCheckedTableColumnsChange(item)"
        >
          {{ item.label }}
        </el-checkbox>
      </el-popover> -->
    <!-- </el-button-group> -->
  </div>
</template>
<script>
import request from '@/utils/request'
import EnumInterface from '@/api/enum'
import CRUD, { crud } from '@crud/crud'
import { downloadFile } from '@/utils/index'
import { getToken } from '@/utils/auth'
function sortWithRef(src, ref) {
  const result = Object.assign([], ref)
  let cursor = -1
  src.forEach((e) => {
    const idx = result.indexOf(e)
    if (idx === -1) {
      cursor += 1
      result.splice(cursor, 0, e)
    } else {
      cursor = idx
    }
  })
  return result
}

export default {
  mixins: [crud()],
  props: {
    showRightBtn: { default: true, type: Boolean },
    permission: {
      type: Object,
      default: () => {
        return {}
      }
    },
    hiddenColumns: {
      type: Array,
      default: () => {
        return []
      }
    },
    ignoreColumns: {
      type: Array,
      default: () => {
        return []
      }
    },
    specialBtn: {
      type: Boolean,
      default: false
    },
    modelType: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      showPopover: false,
      // 工单类型
      sheetList: [],
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      fileList: [],
      tableColumns: [],
      allColumnsSelected: true,
      allColumnsSelectedIndeterminate: false,
      tableUnwatcher: null,
      // 忽略下次表格列变动
      ignoreNextTableColumnsChange: false
    }
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  watch: {
    'crud.props.table'() {
      this.updateTableColumns()
      this.tableColumns.forEach((column) => {
        if (this.hiddenColumns.indexOf(column.property) !== -1) {
          column.visible = false
          this.updateColumnVisible(column)
        }
      })
    },
    'crud.props.table.store.states.columns'() {
      this.updateTableColumns()
    }
  },
  created() {
    this.crud.updateProp('searchToggle', true)
  },
  methods: {
    addSheet(item) {
      if (this.modelType != 'pricing') {
        if (item.value === 'PRESS') {
          this.$emit('open')
        } else {
          this.crud.props.businessType = item.value
          this.crud.toAdd()
        }
      } else {
        // if (item.value === "PRESS") {
        // this.$emit("open");
        //   console.log(this,123);
        // } else {
        this.crud.props.businessType = item.value
        this.crud.toAdd()
        // }
      }
      this.showPopover = false
    },

    showSheetType() {
      EnumInterface.queryBusinessType().then((res) => {
        if (res.success) {
          this.sheetList = this.initArray(res.data)
        }
      })
    },

    initArray(data) {
      const e = data
      const list = []
      for (const key in e) {
        const obj = {}
        obj.value = key
        obj.label = e[key] + '工单'
        list.push(obj)
      }
      return list
    },

    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.crud.importLoading = false
          this.$message.error('发生一些未知的错误...请稍后重试')
        }, 300)
      }
    },

    // 文件上传前校验格式
    beforeAvatarUpload(file) {
      this.crud.importLoading = true
      const Xls = file.name.split('.')
      if (Xls[Xls.length - 1] === 'xls' || Xls[Xls.length - 1] === 'xlsx') {
        return file
      } else {
        this.$message.error('上传文件只能是 xls/xlsx 格式!')
        this.crud.importLoading = false
        return false
      }
    },

    // 上传成功后
    uploadSuccess(res, file, fileList) {
      if (!res) {
        this.$message.success('导入成功！')
        this.fileList = []
        this.crud.importLoading = false
        this.crud.refresh()
      } else {
        // this.$message.error('导入失败')
        downloadFile(res, this.crud.title + '导入失败数据', 'xlsx')
        this.crud.importLoading = false
      }
    },

    updateTableColumns() {
      const table = this.crud.getTable()
      if (!table) {
        this.tableColumns = []
        return
      }
      let cols = null
      const columnFilter = (e) =>
        e &&
        e.type === 'default' &&
        e.property &&
        this.ignoreColumns.indexOf(e.property) === -1
      const refCols = table.columns.filter(columnFilter)
      if (this.ignoreNextTableColumnsChange) {
        this.ignoreNextTableColumnsChange = false
        return
      }
      this.ignoreNextTableColumnsChange = false
      const columns = []
      const fullTableColumns = table.$children
        .map((e) => e.columnConfig)
        .filter(columnFilter)
      cols = sortWithRef(fullTableColumns, refCols)
      cols.forEach((config) => {
        const column = {
          property: config.property,
          label: config.label,
          visible: refCols.indexOf(config) !== -1
        }
        columns.push(column)
      })
      this.tableColumns = columns
    },

    // 删除
    toDelete(datas) {
      this.$confirm(`确认删除选中的${datas.length}条数据?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.crud.delAllLoading = true
          this.crud.doDelete(datas)
        })
        .catch(() => {})
    },

    // 全选显示改变
    handleCheckAllChange(val) {
      if (val === false) {
        this.allColumnsSelected = true
        return
      }
      this.tableColumns.forEach((column) => {
        if (!column.visible) {
          column.visible = true
          this.updateColumnVisible(column)
        }
      })
      this.allColumnsSelected = val
      this.allColumnsSelectedIndeterminate = false
    },

    // 每次勾选改变列的显示
    handleCheckedTableColumnsChange(item) {
      let totalCount = 0
      let selectedCount = 0
      this.tableColumns.forEach((column) => {
        ++totalCount
        selectedCount += column.visible ? 1 : 0
      })
      if (selectedCount === 0) {
        this.crud.notify('请至少选择一列', CRUD.NOTIFICATION_TYPE.WARNING)
        this.$nextTick(function() {
          item.visible = true
        })
        return
      }
      this.allColumnsSelected = selectedCount === totalCount
      this.allColumnsSelectedIndeterminate =
        selectedCount !== totalCount && selectedCount !== 0
      this.updateColumnVisible(item)
    },

    // 更新表格列的显示隐藏
    updateColumnVisible(item) {
      const table = this.crud.props.table
      const vm = table.$children.find((e) => e.prop === item.property)
      const columnConfig = vm.columnConfig
      if (item.visible) {
        // 找出合适的插入点
        const columnIndex = this.tableColumns.indexOf(item)
        vm.owner.store.commit(
          'insertColumn',
          columnConfig,
          columnIndex + 1,
          null
        )
      } else {
        vm.owner.store.commit('removeColumn', columnConfig, null)
      }
      this.ignoreNextTableColumnsChange = true
    },

    // 搜索栏显示影藏
    toggleSearch() {
      this.crud.props.searchToggle = !this.crud.props.searchToggle
    },
    // 自定已上传
    customUpload(content) {
      const params = new FormData()
      params.append('file', content.file)
      request({
        url: content.action,
        method: 'post',
        data: params,
        header: content.headers
      })
        .then((res) => {
          if (res.code === 20002) {
            request({
              url: content.action.replace('importExcel', 'failExcel'),
              method: 'post',
              responseType: 'blob'
            }).then((res2) => {
              downloadFile(res2, this.crud.title + '导入失败数据', 'xlsx')
              this.crud.importLoading = false
            })
          }
          if (res.code === 20000) {
            this.$message.success('导入成功！')
            this.fileList = []
            this.crud.importLoading = false
            this.crud.refresh()
          }
        })
        .catch((err) => {
          console.log(err, 'err')
        })
    }
  }
}
</script>

<style lang="scss">
.slotClass {
  display: inline-block;
  > div {
    width: 44px !important;
    height: 29px !important;
    button {
      right: 0 !important;
      top: 0 !important;
    }
  }
}
.crud-opts {
  // height: 47px;
  min-height: 47px;
  padding: 4px 0;
  display: -webkit-flex;
  display: flex;
  align-items: center;
}
.crud-opts .crud-opts-right {
  margin-left: auto;
  flex-shrink: 0;
}

.crud-opts .file_upload {
  display: inline-block;
}

.curd_type_list_item {
  cursor: pointer;
  align-items: flex-start;
  height: 28px;
  line-height: 28px;
  &:hover {
    background-color: #f0f1f1;
  }
}
</style>
