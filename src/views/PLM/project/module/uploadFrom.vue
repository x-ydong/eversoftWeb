<template>
  <el-dialog top="12vh" class="sonDialog" append-to-body :visible.sync="show" :close-on-click-modal="false">
    <div class="uoTitle">
      <h2>附件管理</h2>
      <el-popover
        v-model="isShow"
        placement="bottom"
        width="200"
        trigger="click"
      >
        <el-select v-model="form.type" style="margin-bottom:10px" clearable placeholder="请选择文件类型">
          <el-option
            v-for="item in fileTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-select v-model="form.resourceDetailsId" style="margin-bottom:10px" clearable placeholder="部件">
          <el-option
            v-for="item in projectPartDtos"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-upload
          class="file_upload"
          :action="baseUrl + '/plm/project/upload'"
          :file-list="fileList"
          :headers="headers"
          :show-file-list="false"
          :before-upload="beforeAvatarUpload"
          :on-success="uploadSuccess"
          :on-error="uploadError"
          :data="form"
          name="multipartFile"
        >
          <el-button
            class="filter-item"
            size="mini"
            :loading="importLoading"
            type="info"
            icon="el-icon-upload2"
          >选择文件</el-button>
        </el-upload>
        <el-button slot="reference" size="mini">上传</el-button>
      </el-popover>
    </div>
    <el-table
      border
      highlight-current-row
      :data="tableList"
      height="250"
      style="width: 100%;"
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
          <el-popconfirm
            title="确定删除吗？"
            @confirm="removeList(scope.row.id)"
          >
            <el-button
              slot="reference"
              type="text"
              size="mini"
            >删除</el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script>
import plmApi from '@/api/plm/index.js'
import request from '@/utils/request'
import { getToken } from '@/utils/auth'
import { queryFileType, getUpdataTable, removeDown } from '@/api/plm/project.js'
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
      projectPartDtos: [],
      form: {
        // resourceType: 'PLM',
        // resourceCode: '',
        resourceDetailsId: '',
        resourceId: '',
        type: null
      },
      /* 文件类型 */
      fileTypes: [],
      assemblyArr: [],
      fileList: [],
      tableList: [],
      importLoading: false,
      HYBRID_API: ''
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
        console.log(this.receipts, 'receipts')
        this.receipts.projectPartDtos.forEach(item => {
          if (item.id) {
            this.projectPartDtos.push(item)
          }
        })
        this.getFileType()
        this.UpdataTable()
      }
    }
  },
  created() {
    this.getHybridUrl()
  },
  methods: {
    // 表格数据获取
    async UpdataTable() {
      const res = await getUpdataTable(this.receipts.id)
      if (res.success) {
        this.tableList = res.data.content
      }
    },
    // 获取文件类型
    async getFileType() {
      const res = await queryFileType()
      if (res.success) {
        const arr = Object.keys(res.data).map(key => {
          return { label: res.data[key], value: key }
        })
        this.fileTypes = arr
      }
    },
    /* 上传之前的校验 */
    beforeAvatarUpload(file) {
      const fileName = file.name.substring(file.name.lastIndexOf('.') + 1)
      if (this.form.type == 'TIFF' || this.form.type == 'PPF' || this.form.type == 'PDF') {
        if (fileName.toUpperCase() != this.form.type) {
          this.$message.error('文件类型不一致')
          return false
        }
      }
      if (this.form.type === '' || this.form.resourceDetailsId === '') {
        this.$message.error('请选择类型和部件')
        return false
      }
      this.form.resourceCode = this.receipts.code
      this.form.resourceId = this.receipts.id
      this.importLoading = true
    },
    // 上传成功
    async uploadSuccess(res, file, fileList) {
      const fileName = file.name.substring(file.name.lastIndexOf('.') + 1)
      console.log(fileName)
      console.log(res)
      if (res.success) {
        this.$message.success('导入成功！')
        this.UpdataTable()
        this.importLoading = false
        if (fileName === 'pdf') {
          const r = await this.UploadPdf(res.data.content)
          if (r.success) {
            console.log(r, '成功')
          }
        }
      } else {
        this.$message.error('发生一些未知的错误...请稍后重试')
        this.importLoading = false
      }
      this.form.resourceCode = null
      this.form.resourceId = null
    },
    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.isShow = false
          this.importLoading = false
          this.$message.error('发生一些未知的错误...请稍后重试')
        }, 300)
      }
    },
    // 下载文件
    Down(url) {
      window.open(url)
    },
    // 删除文件
    async removeList(id) {
      const res = await removeDown(id)
      if (res.success) {
        this.$message.success('删除成功')
        this.UpdataTable()
      }
    },
    // 获取对接接口
    async getHybridUrl() {
      const res = await plmApi.getHybrid()
      if (res.success) {
        this.HYBRID_API = res.data.content
      }
    },
    // 上传对接请求封装
    UploadPdf(fileUrl) {
      let row = null
      this.receipts.projectPartDtos.some(item => {
        if (item.id === this.form.resourceDetailsId) {
          row = item
          return true
        }
      })
      return request({
        url: `${this.HYBRID_API}/hybridapi/UploadPdf?fileUrl=${fileUrl}&code=${this.receipts.code}_${row.id}&gmt_create=${row.gmtCreate}`,
        method: 'get'
      })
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
