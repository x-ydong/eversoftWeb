<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="700px"
    @close="close"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <el-form-item label="档案类型">
        <el-select
          v-model="form.type"
          clearable
          filterable
          placeholder="请选档案类型"
          class="filter-item"
          @visible-change="queryCus($event)"
        >
          <el-option
            v-for="item in archiveType"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="width: 200px" />
      <el-form-item label="客户" prop="customerId">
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
            :key="item.key"
            :label="item.label"
            :value="item.value"
                :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="width: 200px" />
      <el-form-item label="图片上传" prop="image">
        <div class="upImg">
          <el-upload
            ref="elupload"
            :action="baseUrl + '/oss/jpeg'"
            :headers="headers"
            list-type="picture-card"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
            :on-success="handleAvatarSuccess"
            :on-change="handleChange"
            :file-list="imgs"
            :limit="3"
            accept=".jpeg,.jpg,.gif,.png"
            :class="{ disabledUpload: disabledUp }"
          >
            <i class="el-icon-plus" />
          </el-upload>
          <el-dialog :visible.sync="dialogVisible" append-to-body>
            <img width="100%" :src="dialogImageUrl" alt="" />
          </el-dialog>
        </div>
      </el-form-item>
      <el-form-item style="width: 200px" />

      <!--制作版档案-->

      <el-form-item v-if="form.type == '1'" label="版号" prop="code">
        <el-input v-model="form.code" style="width: 200px" size="mini" />
      </el-form-item>
      <el-form-item v-if="form.type == '1'" label="制作版名称" prop="name">
        <el-input v-model="form.name" style="width: 200px" size="mini" />
      </el-form-item>
      <el-form-item v-if="form.type == '1'" label="制作版尺寸">
        <el-input v-model="form.size" style="width: 200px">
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

      <!-- 资料袋档案 -->
      <el-form-item v-if="form.type == '0'" label="资料袋号" prop="code">
        <el-input v-model="form.code" style="width: 200px" size="mini" />
      </el-form-item>
      <el-form-item v-if="form.type == '0'" label="资料袋名称" prop="name">
        <el-input v-model="form.name" style="width: 200px" size="mini" />
      </el-form-item>
      <!-- <el-form-item label="档案编号" prop="code">
        <el-input v-model="form.code" style="width: 200px" />
      </el-form-item> -->
      <!-- <el-form-item label="档案名称" prop="name">
        <el-input v-model="form.name" style="width: 200px" />
      </el-form-item> -->
      <el-form-item v-if="form.type == '0'" label="档案尺寸" prop="size">
        <el-input v-model="form.size" style="width: 200px">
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

      <!-- <el-form-item label="档案编号" prop="code">
        <el-input v-model="form.code" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="档案名称" prop="name">
        <el-input v-model="form.name" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="档案尺寸" prop="size">
        <el-input v-model="form.size" style="width: 200px;">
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
      </el-form-item> -->
      <el-form-item v-if="form.type == '0'" label="存放位置" prop="storageArea">
        <el-input v-model="form.storageArea" style="width: 200px" />
      </el-form-item>
      <!-- <el-form-item label="数量" prop="storageArea">
        <el-input v-model="form.amount" style="width: 200px;" />
      </el-form-item> -->
      <el-form-item label="印色" prop="printColor">
        <el-input v-model="form.color" style="width: 200px" />
      </el-form-item>
      <el-form-item label="拼数" prop="pnum">
        <el-input v-model="form.pnum" type="number" style="width: 200px" />
      </el-form-item>
      <el-form-item label="经办人" prop="pnum">
        <el-input v-model="form.operator" style="width: 200px" />
      </el-form-item>
      <!-- <el-form-item label="来源" prop="pnum">
        <el-input v-model="form.source" style="width: 200px;" />
      </el-form-item> -->
      <!-- <el-form-item
        class="remark"
        label="备注"
        prop="remark"
        style="marginBottom:0"
      >
        <el-input
          v-model="form.remark"
          type="textarea"
          style="width:200px;"
          size="mini"
        />
      </el-form-item>
      <el-form-item label="样稿类型" prop="pnum">
        <el-select
          v-model="form.proofingId"
          placeholder="请选择样稿类型"
          class="filter-item"
          style="width: 200px"
          @visible-change="getProofings($event)"
        >
          <el-option
            v-for="item in proofings"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="工程袋号" prop="workBag">
        <el-input
          v-model="form.workBag"
          style="width:200px;"
          size="mini"
        />
      </el-form-item>
      <el-form-item label="档案新旧" prop="newOld">
        <el-select
          v-model="form.newOld"
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option
            label="新"
            value="新"
          />
          <el-option
            label="旧"
            value="旧"
          />
        </el-select>
      </el-form-item> -->
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU"> 取消 </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="crud.submitCU"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { form } from "@crud/crud";
import CRUD from "@crud/crud";
import { getToken } from "@/utils/auth";
import { detailPage } from "@/api/base/archive";
import loginVue from "../../../login.vue";
const defaultForm = {
  id: null,
  code: "",
  name: "",
  color: "",
  customerId: "",
  pnum: 0,
  size: "",
  storageArea: "",
  enabled: true,
  remark: "",
  proofingId: "",
  operator: "",
  source: "",
  amount: "",
  image: null,
  image2: null,
  image3: null,
  newOld: "新",
  type: 0,
};
export default {
  mixins: [form(defaultForm)],
  props: {
    customers: {
      type: Array,
      required: true,
    },
    proofings: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      archiveType: [
        {
          key: 1,
          label: "制作版",
          value: 1,
        },
        {
          key: 0,
          label: "资料袋",
          value: 0,
        },
      ],
      rules: {
        customerId: [
          { required: true, message: "请选择客户", trigger: "change" },
        ],
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入档案编号", trigger: "blur" }],
      },
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      disabledUp: false,
      dialogVisible: false,
      // 上传后的图片
      imgs: [],
      // 预览框的图片路径
      dialogImageUrl: "",
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  watch: {},
  methods: {
    [CRUD.HOOK.beforeSubmit]() {
      this.form.image = null;
      this.form.image2 = null;
      this.form.image3 = null;
      this.imgs.forEach((item, index) => {
        if (item.response) {
          if (index == 0) {
            this.form.image = item.response.data.content;
          } else {
            this.form[`image${index + 1}`] = item.response.data.content;
          }
        } else {
          if (index == 0) {
            this.form.image = item.url;
          } else {
            this.form[`image${index + 1}`] = item.url;
          }
        }
      });
    },
    [CRUD.HOOK.beforeToEdit]() {
      if (this.form.image) {
        this.imgs.push({
          url: this.form.image,
        });
      }
      if (this.form.image2) {
        this.imgs.push({
          url: this.form.image2,
        });
      }
      if (this.form.image3) {
        this.imgs.push({
          url: this.form.image3,
        });
      }
      this.disabledUp = this.imgs.length >= 3;
      /* this.$parent.getCustomer() */
      this.$parent.getProofings();
      // this.form.printColor = this.form.color[0]
    },
    // 打开客户选择下拉框事件
    queryCus(e) {
      /* if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      } */
    },
    // 请求样稿数据
    getProofings(e) {
      if (e) {
        this.$parent.getProofings();
      }
    },
    // 限制图添加按钮
    handleChange(file, fileList) {
      this.disabledUp = fileList.length >= 3;
    },
    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      this.imgs = fileList;
      // if(this.form.image == null){
      //   this.form.image = res.data.content
      // }else if(this.form.image2 == null){
      //   this.form.image2 = res.data.content
      // }else{
      //   this.form.image3 = res.data.content
      // }
    },

    // 删除图片
    async handleRemove(file, fileList) {
      this.imgs = fileList;
      this.disabledUp = fileList.length >= 3;
    },

    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 关闭表单
    close() {
      this.dialogImageUrl = "";
      this.imgs = [];
      this.disabledUp = false;
    },
  },
};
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
.upImg .disabledUpload ::v-deep .el-upload--picture-card {
  display: none !important;
}
</style>
