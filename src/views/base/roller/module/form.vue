<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="700px"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <!-- <el-form-item label="客户" prop="customerId">
        <el-select
          v-model="form.customerId"
          clearable
          filterable
          placeholder="请选择客户"
          class="filter-item"
          @visible-change="queryCus($event)"
        >
          <el-option
            v-for="item in customers"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select> -->
      <!-- </el-form-item> -->
      <!-- <el-form-item style="width:200px" /> -->
      <el-form-item label="版辊编号" prop="code">
        <el-input v-model="form.code" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="版辊名称" prop="name">
        <el-input v-model="form.name" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="版辊尺寸" prop="size">
        <el-input v-model="form.size" style="width: 200px;">
          <span slot="suffix">mm</span>
        </el-input>
      </el-form-item>
      <el-form-item label="存放位置" prop="storageArea">
        <el-input v-model="form.storageArea" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="采购时间" prop="purchaseDate">
        <el-date-picker
          v-model="form.purchaseDate"
          type="datetime"
          placeholder="选择采购时间"
          style="width:200px"
          value-format="yyyy-MM-dd HH:mm:ss"
          :picker-options="pickerOptions1"
        />
      </el-form-item>
      <el-form-item label="报废阈值" prop="number">
        <el-input v-model="form.number" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="报废时间" prop="validityDate">
        <el-date-picker
          v-model="form.validityDate"
          type="datetime"
          placeholder="选择报废时间"
          style="width:200px"
          value-format="yyyy-MM-dd HH:mm:ss"
          :picker-options="pickerOptions2"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="form.remark" type="textarea" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="版辊图片" prop="imgPath">
        <el-upload
          :action="baseUrl + '/oss/save'"
          :headers="headers"
          list-type="picture-card"
          :on-preview="handlePictureCardPreview"
          :on-remove="handleRemove"
          :on-success="handleAvatarSuccess"
          :file-list="imgs"
          name="multipartFile"
          accept=".jpeg,.jpg,.gif,.png"
          :class="{ disabledUpload: imgs.length && imgs.length >= 1 }"
        >
          <i class="el-icon-plus" />
        </el-upload>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="crud.cancelCU">
        取消
      </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="crud.submitCU"
      >
        确认
      </el-button>
    </div>
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>
  </el-dialog>
</template>

<script>
import { form } from '@crud/crud'
import { getToken } from '@/utils/auth'
const defaultForm = {
  id: null,
  code: '',
  name: '',
  storageArea: '',
  imgPath: [],
  enabled: true,
  remark: null,
  number: '',
  validityDate: '',
  purchaseDate: '',
  size: ''
}
export default {
  mixins: [form(defaultForm)],
  props: {
    customers: {
      type: Array,
      required: true
    }
  },
  data() {
    const _that = this
    var validateNumber = (rule, value, callback) => {
      const reg = /(^0\.[1-9][0-9]?$)|(^[1-9]\d*(\.[0-9][1-9]?)?$)/
      const num = Number(value)
      if (!reg.test(num)) {
        callback(new Error('报废阈值输入错误!'))
      } else {
        _that.form.number = num
        callback()
      }
    }
    return {
      pickerOptions1: {
        disabledDate(val) {
          if (_that.form.validityDate) {
            const time = _that.form.validityDate.replace(/-/g, '/')
            if (val.getTime() > new Date(time).getTime()) {
              return true
            } else {
              return false
            }
          } else {
            return false
          }
        }
      },
      pickerOptions2: {
        disabledDate(val) {
          if (_that.form.purchaseDate) {
            const time = _that.form.purchaseDate.replace(/-/g, '/')
            if (val.getTime() < new Date(time).getTime()) {
              return true
            } else {
              return false
            }
          } else {
            return true
          }
        }
      },
      rules: {
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }, { max: 20, message: '长度最大20个字符', trigger: 'blur' }],
        code: [{ required: true, message: '请输入版辊编号', trigger: 'blur' }, { max: 30, message: '长度最大30个字符', trigger: 'blur' }],
        number: [
          { required: true, message: '请输入报废阈值', trigger: 'blur' },
          { validator: validateNumber, trigger: 'blur' }
        ],
        validityDate: [
          { required: true, message: '请选择报废时间', trigger: 'blur' }
        ]
      },
      imgs: [],
      dialogVisible: false,
      dialogImageUrl: '',
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL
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
    'crud.status.cu': {
      handler(val) {
        if (this.form.imgPath) {
          this.imgs = this.form.imgPath.map(item => {
            return { url: item }
          })
        } else {
          this.imgs = []
        }
        if (val == 0) {
          this.imgs = []
        }
      }
    }
  },
  methods: {
    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      }
    },
    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      if (res.success) {
        this.imgs.push({ url: res.data.content })
        this.form.imgPath.push(res.data.content)
      } else {
        this.$message.error('上传失败!')
      }
    },
    // 删除图片
    handleRemove(file, fileList) {
      this.imgs = fileList
      this.form.imgPath = fileList.map(item => {
        return item.url
      })
    },
    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
