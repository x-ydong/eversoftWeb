<template>
  <el-dialog :visible.sync="showArch" width="700px" @close="close">
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      size="small"
      label-width="100px"
      top="13vh"
    >
      <el-form-item label="客户" prop="customerId">
        <el-input v-model="form.customerName" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item style="width: 200px" />
      <el-form-item label="档案图片" prop="image">
        <div class="upImg">
          <el-image
            style="width: 120px; height: 120px"
            :src="form.image"
            :preview-src-list="[...form.image]"
          >
            <div slot="error" class="image-slot">
              <i style="font-size: 40px" class="el-icon-picture-outline" />
            </div>
          </el-image>
        </div>
      </el-form-item>
      <el-form-item style="width: 200px" />
      <el-form-item label="档案编号" prop="code">
        <el-input v-model="form.code" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="档案名称" prop="name">
        <el-input v-model="form.name" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="档案尺寸" prop="size">
        <el-input v-model="form.size" readonly style="width: 200px">
          <div slot="suffix">
            <el-tooltip
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span>mm</span>
            </el-tooltip>
          </div>
        </el-input>
      </el-form-item>
      <el-form-item label="存放位置" prop="storageArea">
        <el-input v-model="form.storageArea" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="数量" prop="storageArea">
        <el-input v-model="form.amount" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="印色" prop="printColor">
        <el-input v-model="form.color" style="width: 200px" />
      </el-form-item>
      <el-form-item label="拼数" prop="pnum">
        <el-input
          v-model="form.pnum"
          readonly
          type="number"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="经办人" prop="pnum">
        <el-input v-model="form.operator" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item label="来源" prop="pnum">
        <el-input v-model="form.source" readonly style="width: 200px" />
      </el-form-item>
      <el-form-item
        class="remark"
        label="备注"
        prop="remark"
        style="marginbottom: 0"
      >
        <el-input
          v-model="form.remark"
          readonly
          type="textarea"
          style="width: 200px"
          size="mini"
        />
      </el-form-item>
      <el-form-item label="样稿类型" prop="pnum">
        <el-input
          v-model="form.proofing"
          readonly
          style="width: 200px"
          size="mini"
        />
      </el-form-item>
      <el-form-item label="工程袋号" prop="workBag">
        <el-input
          v-model="form.workBag"
          readonly
          style="width: 200px"
          size="mini"
        />
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
import { getToken } from '@/utils/auth'
export default {
  data() {
    return {
      form: {
        id: null,
        code: '',
        name: '',
        color: '',
        customerId: '',
        pnum: 0,
        size: '',
        storageArea: '',
        enabled: true,
        remark: '',
        proofingId: '',
        operator: '',
        source: '',
        amount: '',
        image: ''
      },
      showArch: false,
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      disabledUp: false,
      dialogVisible: false,
      // 上传后的图片
      imgs: [],
      // 预览框的图片路径
      dialogImageUrl: ''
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
  watch: {},
  methods: {
    // 打开表单
    showArchiveDia(form) {
      this.showArch = true
      this.form = form
    },
    // 关闭表单
    close() {
      this.showArch = false
      this.dialogImageUrl = ''
      this.imgs = []
      this.disabledUp = false
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
.remark {
  ::v-deep .el-form-item__content {
    width: 50%;
  }
}
.upImg {
  .el-image {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f7fa;
  }
}
</style>
