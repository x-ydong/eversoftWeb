<template>
  <el-dialog
    append-to-body
    :visible="show"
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
      label-width="110px"
    >
      <el-form-item label="模具类型" prop="mouldType">
        <el-select
          v-model="form.mouldType"
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option
            v-for="item in mouldTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="模具属性" prop="type">
        <el-select
          placeholder="请选择"
          style="width: 200px"
          v-model="form.type"
        >
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item ref="cus" label="客户名称" prop="customerId">
        <el-select
          v-model="form.customerId"
          style="width: 200px"
          clearable
          filterable
          placeholder="请选择客户"
          class="filter-item"
        >
          <el-option
            v-for="item in customers"
            :key="item.key"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="模具编号" prop="code">
        <el-input v-model="form.code" style="width: 200px" />
      </el-form-item>
      <el-form-item label="模具名称" prop="name">
        <el-input v-model="form.name" style="width: 200px" />
      </el-form-item>
      <el-form-item label="模具尺寸" prop="size">
        <el-input v-model="form.size" style="width: 200px">
          <div slot="suffix">
            <el-tooltip
              :disabled="!tooltipDisabled"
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
      <el-form-item label="刀模新旧" prop="newOld">
        <el-select
          v-model="form.newOld"
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option label="新" value="新" />
          <el-option label="旧" value="旧" />
        </el-select>
      </el-form-item>
      <el-form-item label="存放位置" prop="storageArea">
        <el-input v-model="form.storageArea" style="width: 200px" />
      </el-form-item>
      <el-form-item label="拼数" prop="pnum">
        <el-input v-model="form.pnum" type="number" style="width: 200px" />
      </el-form-item>
      <el-form-item label="报废阈值" prop="number">
        <el-input v-model="form.number" style="width: 200px" />
      </el-form-item>
      <el-form-item label="报废时间" prop="validityDate">
        <el-date-picker
          v-model="form.validityDate"
          type="datetime"
          placeholder="选择报废时间"
          value-format="yyyy-MM-dd HH:mm:ss"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="未使用报废周期" prop="unusedScrapCycle">
        <el-input-number
          v-model="form.unusedScrapCycle"
          :min="0"
          :max="99999999999"
          label="报废周期"
          style="width: 184px"
        />
        <span>天</span>
      </el-form-item>
      <el-form-item label="刀模图片" prop="imgPath">
        <el-tooltip
          :disabled="!tooltipDisabled"
          class="item"
          effect="dark"
          content="上传设备图片"
          placement="top-start"
        >
          <el-upload
            :action="baseUrl + '/oss/save'"
            :headers="headers"
            list-type="picture-card"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
            :on-success="handleAvatarSuccess"
            :on-change="handleChange"
            :file-list="imgs"
            name="multipartFile"
            accept=".jpeg,.jpg,.gif,.png"
            :class="{ disabledUpload: imgs.length && imgs.length >= 1 }"
          >
            <i class="el-icon-plus" />
          </el-upload>
        </el-tooltip>
      </el-form-item>
    </el-form>
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog>
    <div class="dialog-footer" style="display: flex; justify-content: end">
      <el-button @click="show = false"> 取消</el-button>
      <el-button type="primary" @click="save"> 确认 </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { initData } from "@/api/data";
import { getToken } from "@/utils/auth";
import { queryMouldType } from "@/api/enum";
import { mapState } from "vuex";
import die from "@/api/base/die";
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    const _that = this;
    var validateNumber = (rule, value, callback) => {
      const reg = /(^0$)|(^-?[1-9]\d*$)/;
      const num = Number(value);
      if (!reg.test(num)) {
        callback(new Error("报废阈值输入错误!"));
      } else {
        _that.form.number = num;
        callback();
      }
    };
    return {
      activeName: "editDM",
      options: [
        { value: 0, label: "公用" },
        { value: 1, label: "客户" },
      ],
      mouldTypeOptions: [],
      rules: {
        type: [
          { required: true, message: "请先选择刀模类型", trigger: "change" },
        ],
        mouldType: [
          { required: true, message: "请先选择模具类型", trigger: "change" },
        ],
        customerId: [
          { required: true, message: "请选择客户", trigger: "change" },
        ],
        name: [
          { required: true, message: "请输入名称", trigger: "blur" },
          { max: 100, message: "长度最大100个字符", trigger: "blur" },
        ],
        code: [
          { required: true, message: "请输入档案编号", trigger: "blur" },
          { max: 30, message: "长度最大30个字符", trigger: "blur" },
        ],
        number: [
          { required: false, message: "请输入报废阈值", trigger: "blur" },
          { validator: validateNumber, trigger: "blur" },
        ],
        validityDate: [
          { required: true, message: "请选择报废时间", trigger: "blur" },
        ],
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
      // 上传后的图片
      imgs: [],
      // 预览框的图片路径
      dialogImageUrl: "",
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      disabledUp: false,
      dialogVisible: false,
      form: {},
      customers: [],
    };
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
    ...mapState({
      tooltipDisabled: (state) => state.settings.showTip,
    }),
  },
  mounted() {
    this.queryCus();
    this.getMouldType();
    this.getCustomer()
  },
  methods: {
    close() {
      this.show = false;
    },
    getCustomer() {
      const cusUrl = "/acl/combo/customerAll";
      initData(cusUrl).then((res) => {
        if (res.success) {
          this.customers = res.data.content;
        }
      });
    },
    async save() {
      const res = await die.add(this.form);
      if (res.success) {
        this.$message.success("添加成功");
        this.$refs.form.resetFields();
        this.imgs = [];
        this.show = false;
        this.$parent.queryDieData();
      }
    },
    // 请求客户列表
    queryCus() {
      // const params = {
      //   current: 0,
      //   size: 9999,
      //   sort: ["id,desc"],
      // };
      // const cusUrl = "/base/customer";
      const cusUrl = "/acl/combo/customerAll";
      initData(cusUrl).then((res) => {
        if (res.success) {
          this.dieCustomers = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },
    // 限制图添加按钮
    handleChange(file, fileList) {
      // this.disabledUp = fileList.length >= 1
    },
    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      if (res.success) {
        this.imgs.push({ url: res.data.content });
        if (!this.form.imgPath) {
          this.form.imgPath = [];
        }
        this.form.imgPath.push(res.data.content);
      }
    },
    // 删除图片
    handleRemove(file, fileList) {
      this.imgs = fileList;
      this.form.imgPath = fileList.map((item) => {
        return item.url;
      });
    },
    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 请求模具类型枚举
    async getMouldType() {
      const res = await queryMouldType();
      if (res.success) {
        const arr = [];
        Object.keys(res.data).forEach((key) => {
          arr.push({
            value: key,
            label: res.data[key],
          });
        });
        this.mouldTypeOptions = arr;
      }
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
.upImg {
  padding-left: 20px;
}
</style>
<style>
.upImg .el-upload--picture-card {
  /* width: 120px;
    height: 120px;
    line-height: 132px; */
}

.upImg .el-upload-list__item {
  /*  width: 120px;
    height: 120px; */
}

.upImg .disabledUpload .el-upload--picture-card {
  display: none !important;
}
</style>
