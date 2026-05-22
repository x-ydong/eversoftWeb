<template>
  <div style="width: 100%">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="workCode" label="工单号" />
      <el-table-column prop="prodName" label="产品名称" />
      <el-table-column prop="partName" label="部件名称" />
      <!-- <el-table-column prop="partId" label="部件ID"> </el-table-column> -->
      <el-table-column prop="cardId" label="工位卡ID">
        <template slot-scope="scope">
          <el-input v-model="scope.row.cardId" style="width: 100px" />
          <el-button
            :loading="scope.row.loading"
            :disabled="scope.row.flag"
            @click="bind(scope.row)"
          >绑定</el-button>
          <el-button @click="unBind(scope.row)">解绑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div style="display: flex; justify-content: flex-end; margin: 10px">
      <!-- <el-button @click="save">保存</el-button> -->
      <el-button @click="close">关闭</el-button>
    </div>
  </div>
</template>
<script>
import * as outStorageApi from '@/api/warehouse/outStorage'
import bus from '@/utils/bus'
import axios from 'axios'
export default {
  props: {
    outStorageId: {
      type: String,
      default: ''
    },
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tableData: []
    }
  },
  created() {
    this.getData()
  },
  methods: {
    getData() {
      outStorageApi
        .bindCard({ outStorageId: this.outStorageId })
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content
            this.tableData.forEach((item) => {
              this.$set(item, 'loading', false)
              if (item.cardId) this.$set(item, 'flag', true)
            })
          }
        })
    },
    save(row) {
      outStorageApi
        .saveCard({ cardId: row.cardId, partId: row.partId })
        .then((res) => {
          if (res.success) {
            this.$set(row, 'flag', true)
            this.$message.success('保存成功！')
          }
        })
    },
    close() {
      this.$layer.close(this.layerid)
      bus.$emit('refreshTableData')
    },
    bind(row) {
      // this.$set(row, "loading", true);
      if (row.cardId) {
        // 绑定
        this.save(row)
      } else {
        this.$message.warning('请输入卡号')
        return
      }
    },
    unBind(row) {
      outStorageApi.unBind(row.cardId).then((res) => {
        if (res.success) {
          this.$set(row, 'cardId', null)
          this.$message.success('解绑成功')
        }
      })
    }
  }
}
</script>
<style scoped>
/deep/.el-button {
  color: #909399;
  background: #f4f4f5;
}
/deep/.el-table th.el-table__cell {
  height: 29px !important;
  padding: 0 !important;
  background-color: #999da5 !important;
  color: #fff !important;
}
/deep/.el-table th.el-table__cell > .cell {
  display: inline-block;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  position: relative;
  vertical-align: middle;
  padding-left: 10px;
  padding-right: 10px;
  width: 100%;
}
/deep/.el-table tr {
  background: transparent;
}
</style>
