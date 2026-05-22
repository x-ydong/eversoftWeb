<template>
  <el-dialog
    append-to-body
    :visible.sync="show"
    :title="eFormType === 0 ? '新增资料袋' : '新增制作版'"
    width="700px"
    :close-on-click-modal="false"
    :before-close="close"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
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
      <el-form-item style="width: 200px" />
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

      <el-form-item :label="eFormType === 0 ? '资料袋号' : '版号'" prop="code">
        <!-- <el-form-item label="档案编号" prop="code"> -->
        <el-input v-model="form.code" style="width: 200px" />
      </el-form-item>
      <el-form-item label="资料袋名称" prop="name" v-if="eFormType === 0">
        <!-- <el-form-item label="档案名称" prop="name"> -->
        <el-input v-model="form.name" style="width: 200px" />
      </el-form-item>
      <el-form-item label="制作版名称" prop="name" v-if="eFormType === 1">
        <!-- <el-form-item label="档案名称" prop="name"> -->
        <el-input v-model="form.name" style="width: 200px" />
      </el-form-item>
      <el-form-item :label="eFormType === 0  ? '档案尺寸' :   '制作版尺寸'" prop="size">
        <!-- <el-form-item label="档案尺寸" prop="size"> -->
        <el-input v-model="form.size" style="width: 200px">
          <div slot="suffix">
            <el-tooltip class="item" effect="dark" content="单位:毫米" placement="top-start">
              <span>mm</span>
            </el-tooltip>
          </div>
        </el-input>
      </el-form-item>

      <!-- <el-form-item style="width: 200px" />
      <el-form-item label="档案编号" prop="code">
        <el-input v-model="form.code" style="width: 200px" />
      </el-form-item>
      <el-form-item label="档案名称" prop="name">
        <el-input v-model="form.name" style="width: 200px" />
      </el-form-item>
      <el-form-item label="档案尺寸" prop="size">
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
      </el-form-item> -->
      <el-form-item label="存放位置" prop="storageArea" v-if="eFormType === 0 ">
        <el-input v-model="form.storageArea" style="width: 200px" />
      </el-form-item>

      <!-- <el-form-item label="数量" prop="storageArea">
        <el-input v-model="form.amount" style="width: 200px" />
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
        <el-input v-model="form.source" style="width: 200px" />
      </el-form-item>

      <el-form-item
        class="remark"
        label="备注"
        prop="remark"
        style="marginbottom: 0"
      >
        <el-input
          v-model="form.remark"
          type="textarea"
          style="width: 200px"
          size="mini"
        />
      </el-form-item>
      <el-form-item label="样稿类型" prop="pnum">
        <el-select
          v-model="form.proofingId"
          placeholder="请选择样稿类型"
          class="filter-item"
          style="width: 200px"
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
        <el-input v-model="form.workBag" style="width: 200px" size="mini" />
      </el-form-item>
      <el-form-item label="档案新旧" prop="newOld">
        <el-select
          v-model="form.newOld"
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option label="新" value="新" />
          <el-option label="旧" value="旧" />
        </el-select>
      </el-form-item> -->
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="close"> 取消 </el-button>
      <!-- :loading="crud.status.cu === 2" -->
      <el-button type="primary" @click="submit">
        <!-- @click="crud.submitCU" -->
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { initData } from "@/api/data";
import { getToken } from "@/utils/auth";
import { add, workCreate, getProofings } from "@/api/base/archive";
import workOption from "@/api/production/workSheet";
// const defaultForm = {
//   id: null,
//   code: '',
//   name: '',
//   color: '',
//   customerId: '',
//   pnum: 0,
//   size: '',
//   storageArea: '',
//   enabled: true,
//   remark: ''
// }
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    newData: {
      type: Object,
      default: () => {}
    },
    eFormType: {
      type: Number, // 0 资料 1 制版
      default: 0
    },
    customerId: {
      default: 0
    },
    customers: {
      type: Array,
      default: () => []
    }
  },
  watch: {
    newData: {
      handler(val) {
        this.$set(this.form, "code", val.archiveCode);
        this.$set(this.form, "name", val.archiveName);
        workOption.archiveCodeSet().then((res) => {
          if (res && res.data.content == 0) this.$set(this.form, "code", null);
        });
      },
      immediate: true,
    },
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
    show: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit("update:visible", val);
      },
    },
  },
  data() {
    return {
      dialogVisible: false,
      // 上传后的图片
      imgs: '',
      // 预览框的图片路径
      dialogImageUrl: "",
      disabledUp: false,
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      rules: {
        customerId: [
          { required: true, message: "请选择客户", trigger: "change" },
        ],
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入档案编号", trigger: "blur" }],
        /*  size: [{ required: true, message: '请输入尺寸', trigger: 'blur' }],
        storageArea: [
          { required: true, message: '请输入存放位置', trigger: 'blur' }
        ],
        color: [{ required: true, message: '请输入存放位置', trigger: 'blur' }],
        pnum: [
          {
            required: true,
            message: '请输入拼数',
            trigger: 'blur',
            type: 'number'
          }
        ] */
      },
      proofings: [],
      form: {
        pnum: 0,
      },
    };
  },
  created() {
    this.getProofings();
    if (this.customerId != 0) {
      this.form.customerId = this.customerId;
    }
  },
  methods: {
    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },

    // 删除图片
    async handleRemove(file, fileList) {
      this.imgs = fileList;
      this.disabledUp = fileList.length >= 3;
    },
    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      this.imgs = fileList;
    },
    // 限制图添加按钮
    handleChange(file, fileList) {
      this.disabledUp = fileList.length >= 3;
    },

    close() {
        this.form = {};
        // this.$parent.$parent.addArchiveDiag = false;.
        this.show = false;
      // this.dialogImageUrl = "";
      // this.imgs = [];
      // this.disabledUp = false;
      // this.form = {};
      // this.$parent.$parent.addArchiveDiag = false;
    },
    submit() {
      this.form.type = this.eFormType
      console.log(this.eFormType)
      add(this.form).then((res) => {
        if (res.success) {
          if( res.data.hasOwnProperty('content') && res.data.content){
            this.$message.success("新增成功");
            this.$emit("submit", {
              id: res.data.content.id,
              code: res.data.content.code
            });
            this.close();
          }else{
            let msg = this.eFormType === 0 ? '资料袋重复' : '版号重复'
            this.$message.warning(`${msg}`);
          }
        }
      });
      // add(this.form).then((res) => {
      //   if (res.success) {
      //     this.$message.success("新增成功");
      //   }
      // });
    },
    // 请求客户数据
    getProofings() {
      getProofings().then((res) => {
        if (res.success) {
          this.proofings = res.data.content;
          // console.log(this.proofings, "this.proofings");
        }
      });
    },

    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        this.getCustomer();
      }
    },

    // 请求客户数据
    getCustomer() {
      // const params = {
      //   current: this.currentPage,
      //   size: 50,
      //   sort: ["id,desc"],
      //   blurry: this.filterName || '',
      // };
      // const cusUrl = "/base/customer";
      initData(cusUrl).then((res) => {
        if (res.success) {
          this.customers = JSON.parse(JSON.stringify(res.data.content));
        }
      })
    },
    // // 滚动条-触底加载下一页
    // selectLoadMore(){
    //   // 如果超出最大页码，停止
    //   if (this.currentPage >= this.total) {
    //     return;
    //   }
    //   this.currentPage += 1
    //   this.getCustomer();
    // },
    // // filter方法
    // filter(val) {
    //   this.filterName = val;
    //   this.currentPage = 1;
    //   this.customers = [];
    //   this.getCustomer();
    // },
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
</style>
