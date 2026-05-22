<template>
  <el-dialog top="12vh" width="500px" class="sonDialog" append-to-body :visible.sync="show" :close-on-click-modal="false">
    <div class="uoTitle">
      <h2>附件管理</h2>
      <el-upload
        class="file_upload"
        :action="baseUrl + '/base/customer/uploadFile/'+rowId"
        :file-list="fileList"
        :headers="headers"
        :show-file-list="false"
        :before-upload="beforeAvatarUpload"
        :on-success="uploadSuccess"
        :on-error="uploadError"
        name="file"
      >
        <el-button
          class="filter-item"
          size="mini"
          :loading="importLoading"
          type="info"
          icon="el-icon-upload2"
        >选择文件</el-button>
      </el-upload>
    </div>
    <el-table
      v-loading="tableLoading"
      border
      highlight-current-row
      :data="tableList"
      height="250"
      style="width: 100%;"
    >
      <el-table-column prop="name" label="文件名称">
        <template slot-scope="scope">
          <el-tooltip class="item" effect="dark" :content="scope.row.name" placement="top">
            <span>{{ scope.row.name }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column width="100px" align="center" label="操作">
        <template slot-scope="scope">
          <el-button
            type="text"
            size="mini"
            @click="Down(scope.row.path)"
          >下载</el-button>
          <el-popconfirm
            title="确定删除吗？"
            @confirm="removeList(scope.row)"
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
import { getToken } from '@/utils/auth'
import crudCustomer from '@/api/base/customer'
import { indexOf } from 'core-js/modules/_enum-bug-keys'
export default {
  props: {
    tailFormFlag: {
      type: Boolean,
      required: true
    },
    rowId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      tableLoading: false,
      isShow: false,
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL,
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
      this.tableList = []
      if (val) {
        this.getDetails()
      }
    }
  },
  methods: {
    async getDetails() {
      this.tableLoading = true
      const res = await crudCustomer.getDetails(this.rowId)
      if (res.success) {
        this.tableList = []
        if (res.data.content.file.length > 0) {
          res.data.content.file.forEach((item) => {
            const arr = item.split('/')
            let name = arr[arr.length - 1]
            if (name.indexOf('-') !== -1) {
              const strArr = name.split('-')
              name = strArr[strArr.length - 1]
            }
            this.tableList.push({
              name: name,
              path: item
            })
          })
        }
        this.tableLoading = false
      } else {
        this.tableLoading = false
      }
    },
    /* 上传之前的校验 */
    beforeAvatarUpload(file) {
      if (file.name.indexOf(',') !== -1) {
        this.$message.error('文件名称请勿包含特殊字符')
        return
      }
      this.importLoading = true
    },
    // 上传成功
    async uploadSuccess(res, file, fileList) {
      if (res.success) {
        this.getDetails()
        this.$message.success('上传成功！')
        this.importLoading = false
      } else {
        this.$message.error('发生一些未知的错误...请稍后重试')
        this.importLoading = false
      }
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
      console.log(url)
      window.open(url)
    },
    // 删除文件
    async removeList(row) {
      const res = await crudCustomer.deleteFile(this.rowId, row.path)
      if (res.success) {
        this.$message.success('删除成功')
        this.getDetails()
      }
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
