<template>
  <el-dialog class="sonDialog" append-to-body :visible.sync="show" :close-on-click-modal="false">
    <div class="uoTitle">
      <h2>附件管理</h2>
    </div>
    <el-table
      border
      highlight-current-row
      :data="tableList"
      style="width: 100%"
    >
      <el-table-column prop="type" label="文件类型" />
      <el-table-column prop="partName" label="部件名称" />
      <el-table-column prop="name" label="文件名" show-overflow-tooltip />
      <el-table-column prop="size" label="文件大小" />
      <el-table-column
        prop="gmtCreate"
        label="上传时间"
        show-overflow-tooltip
      />
      <el-table-column prop="uploadMan" label="上传人" />
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button
            type="text"
            size="mini"
            @click="Down(scope.row.path)"
          >下载</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script>
import { getToken } from '@/utils/auth'
import desApi from '@/api/plm/des.js'
export default {
  props: {
    tailFormFlag: {
      type: Boolean,
      required: true
    },
    receipts: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      isShow: false,
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL,
      form: {
        resourceType: 'PLM',
        resourceCode: '',
        resourceDetailsId: '',
        resourceId: '',
        type: null
      },
      /* 文件类型 */
      fileTypes: [],
      assemblyArr: [],
      fileList: [],
      tableList: [],
      importLoading: false
    }
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    },
    show: {
      get() {
        return this.tailFormFlag
      },
      set(val) {
        this.$emit('update:tailFormFlag', val)
      }
    }
  },
  watch: {
    tailFormFlag(val) {
      if (val) {
        this.UpdataTable()
      } else {
        this.tableList = []
      }
    }
  },
  created() {
  },
  methods: {
    // 表格数据获取
    async UpdataTable() {
      const res = await desApi.getFile(this.receipts.id)
      if (res.success) {
        this.tableList = res.data.content
      }
    },
    Down(url) {
      window.open(url)
    }
  }
}
</script>

<style lang="scss" scoped>
.sonDialog{
  margin-top: 20vh;
}
.uoTitle{
    width: 100%;
    height: 50px;
    margin-bottom:5px ;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
</style>
