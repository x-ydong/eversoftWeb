<template>
  <div class="comp">
    <el-popover
      placement="right"
      width="430"
      trigger="click"
      @hide="saveColumnData"
    >
      <div id="column_table" class="column_table">
        <el-table ref="columnTable" :row-key="getRowKeys" :data="tableColumn" border height="400px">
          <el-table-column property="title" label="列名" align="center">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.title"
                style="width: 90%"
                placeholder="请输入列名"
              />
            </template>
          </el-table-column>
          <el-table-column
            width="120"
            property="width"
            label="宽度"
            align="center"
          >
            <template slot-scope="scope">
              <i
                v-show="scope.$index!==tableColumn.length-1"
                class="el-icon-remove"
                @click="modifyColumnWidth(scope.row, 1)"
              />
              <el-input
                v-model="scope.row.width"
                style="width:60%;"
                :disabled="scope.$index===tableColumn.length-1"
                onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                oninput="if(value.length>9)value=value.slice(0,9)"
                type="number"
                size="mini"
              />
              <i
                v-show="scope.$index!==tableColumn.length-1"
                class="el-icon-circle-plus"
                @click="modifyColumnWidth(scope.row, 0)"
              />
            </template>
          </el-table-column>
          <el-table-column
            width="60"
            property="sort"
            label="排序"
            align="center"
          >
            <template slot-scope="scope">
              <div class="column_sort">
                <i
                  v-show="scope.$index !== 0"
                  class="el-icon-caret-top"
                  @click="btnSort(scope.$index, scope.row, 0)"
                />
                <i
                  v-show="scope.$index !== tableColumn.length - 1"
                  class="el-icon-caret-bottom"
                  @click="btnSort(scope.$index, scope.row, 1)"
                />
              </div>
            </template>
          </el-table-column>
          <el-table-column
            width="100"
            property="display"
            label="显示"
            align="center"
          >
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.display"
                :disabled="scope.$index===tableColumn.length-1"
                active-color="#409EFF"
                @change="changeDisplay(scope.row, scope.$index)"
              />
            </template>
          </el-table-column>
        </el-table>
        <div v-permission="['admin']" class="centerBtn">
          <el-button v-permission="['admin']" type="success" @click="delSaveColumn">保存为初始化设置</el-button>
        </div>
      </div>
      <i slot="reference" class="el-icon-setting option" />
    </el-popover>
  </div>
</template>

<script>
import Sortable from 'sortablejs'
import { updateColumn ,delSaveColumn } from '@/api/data'
export default {
  name: 'ColumnEditor',
  props: {
    tableColumn: {
      type: Array,
      required: true
    },
    tableType: {
      type: String,
      default: null
    }
  },
  watch: {
    tableColumn(val) {
      val.forEach((item, index) => {
        item.sort = index
      })
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.rowDrop()
    })
  },
  methods: {
    getRowKeys(row) {
      return row.sort + row.field
    },
    /*
      此组件不走crud
    */
    // 保存对表格列属性的设置
    saveColumnData() {
      updateColumn(this.tableColumn).then(res => {
        if (res.success) {
          this.$message.success('配置已保存')
          this.$emit('refreshColumn', this.tableType)
        }
      })
    },

    // 改变表格列配置宽度
    modifyColumnWidth(row, flag) {
      if (flag === 0) {
        // 增加
        row.width++
      } else {
        // 减少
        row.width--
      }
    },

    // 改变列配置排序
    btnSort(index, row, flag) {
      // 向上移动
      if (flag === 0) {
        if (index > 0) {
          const row = this.tableColumn[index - 1]
          this.tableColumn.splice(index - 1, 1)
          this.tableColumn.splice(index, 0, row)
        }
      } else if (flag === 1) {
        // 向下移动
        if (index < this.tableColumn.length) {
          const row = this.tableColumn[index + 1]
          this.tableColumn.splice(index + 1, 1)
          this.tableColumn.splice(index, 0, row)
        }
      }
      this.$forceUpdate()
      this.tableColumn.forEach((item, index) => {
        item.sort = index
      })
    },

    // 改变列配置的显示隐藏
    changeDisplay(row, index) {
      const table = this.tableColumn.filter(item => {
        return item.display === true
      })
      if (table.length === 0) {
        this.$message.warning('请至少保留一列数据!')
        row.display = true
      }
    },
    rowDrop() {
      const tbody = this.$refs.columnTable.$el.querySelectorAll(
        '.el-table__body-wrapper > table > tbody'
      )[0]
      const _this = this
      Sortable.create(tbody, {
        draggable: '.el-table__row',
        onEnd(evt) { // 结束拖拽
          const currRow = _this.tableColumn.splice(evt.oldIndex, 1)[0]
	        _this.tableColumn.splice(evt.newIndex, 0, currRow)
          _this.$nextTick(() => {
            _this.tableColumn.forEach((item, index) => {
              item.sort = index
            })
          })
        }
      })
    },
    //支持删除后的保存 
    async delSaveColumn(){
      const res = await delSaveColumn(this.tableColumn)
      if(res.success){
        this.$message.success('配置已保存')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.option {
        color: #fff;
        font-size: 12px;
        &:hover {
          color: turquoise;
        }
        &:active {
          color: dodgerblue;
        }
      }
.column_table {
  user-select: none;
  i {
    color: #c7c9ce;
    &:hover {
      color: rgb(23, 175, 226);
    }
  }
}
.column_sort {
  position: relative;
  i {
    display: block;
    &:hover {
      color: rgb(23, 175, 226);
    }
  }
}
.comp {
  position: relative;
  width: 100%;
  height: 15px;
  .comp_btn {
    position: absolute;
    top: -48px;
    right: 86px;
  }
}
</style>

<style rel="stylesheet/scss" lang="scss">
#column_table {
  /* .el-table__body,
  .el-table__footer {
    width: 100% !important;
  }
  .el-table__header {
    width: calc(100% + 11px) !important;
  } */
}
</style>
