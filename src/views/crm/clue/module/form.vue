<template>
  <div style="margin-top: 10px; width: 100%">
    <p class="tabs_title">基本信息</p>
    <el-form
      class="form"
      :model="form"
      ref="ruleform"
      :rules="rules"
      label-position="left"
      inline
    >
      <el-row>
        <el-col :span="8">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="form.name"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="手机" prop="phone">
            <el-input
              type="number"
              @blur="checkPhone"
              v-model.number="form.phone"
            ></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="公司" prop="company">
            <el-input v-model="form.company"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="8">
          <el-form-item label="职务" prop="title">
            <el-input v-model="form.title"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="邮箱" label-width="50px">
            <el-input v-model="form.email" @blur="checkEmail"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="地址" label-width="50px">
            <el-input v-model="form.address"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="8">
          <el-form-item label="性别" label-width="50px">
            <el-select
              v-model="form.sex"
              placeholder="请选择"
              style="width: 185px"
            >
              <el-option
                v-for="item in sexdata"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户行业">
            <el-select
              style="width: 165px"
              v-model="form.tradeId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in trades"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户级别">
            <el-select
              style="width: 165px"
              v-model="form.customerLvId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in customerLvs"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="8">
          <el-form-item v-if="activeName == 'clue'" label="负责人">
            <el-select
              style="width: 185px"
              v-model="form.salesmanId"
              placeholder="请选择"
              :disabled="activeName != 'clue'"
            >
              <el-option
                v-for="item in userdata"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="线索来源">
            <el-select
              style="width: 165px"
              v-model="form.clueSourceId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in clueSources"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="市场活动">
            <!-- <el-select
              style="width: 100%"
              v-model="form.leaderId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in userdata"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select> -->
            <el-input v-model="form.leader" style="width: 165px"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="12">
          <el-form-item label="线索获取时间">
            <el-date-picker
              v-model="form.catchTime"
              type="datetime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="来源活动">
            <el-input readonly v-model="form.activity">
              <el-button
                slot="append"
                @click="handleActive"
                icon="el-icon-plus"
              ></el-button>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="备注" style="width: 100%">
        <el-input
          style="width: 700px"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="请输入内容"
          v-model="form.remark"
        >
        </el-input>
      </el-form-item>

      <el-form-item style="text-align: right; width: 100%">
        <el-button type="primary" @click="save">确定</el-button>
      </el-form-item>
    </el-form>

    <el-dialog
      append-to-body
      title="添加活动"
      :visible.sync="dialogActive"
      width="50%"
    >
      <el-table :data="tableData" style="width: 100%">
        <el-table-column type="index" width="50" label="序号">
        </el-table-column>
        <template v-for="item in tableConfiguration">
          <el-table-column
            v-if="item.display"
            :key="item.id"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :show-overflow-tooltip="item.field !== 'enabled'"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" width="90">
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="primary"
              @click="handleActiveId(scope.row)"
            >
              选择
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
<script>
import {
  save,
  gettype,
  getuser,
  getstate,
  customerLv,
  trade,
  activityType,
  saveCluePool,
  clueSource,
  getActiveConfig,
  getdataActive,
} from "@/api/crm/clue";
export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    layerid: {
      type: String,
      default: null,
    },
    activeName: {
      type: String,
      default: "clue",
    },
  },
  name: "form",
  data() {
    return {
      tableConfiguration: [],
      tableData: [],
      dialogActive: false,
      clueSources: [],
      typedata: [],
      userdata: [],
      customerLvs: [],
      cluePools: [],
      trades: [],
      sexdata: [
        {
          label: "男",
          value: "男",
        },
        {
          label: "女",
          value: "女",
        },
      ],
      form: {
        catchTime: "",
        //修改人id
        modifiedPeopleId: "",
        //客户级别
        customerLv: "",
        //客户级别id
        customerLvId: "",
        name: "",
        phone: "",
        title: "",
        company: "",
        sex: "",
        //线索来源
        clueSource: "",
        //线索来源id
        clueSourceId: "",
        //客户行业
        trade: "",
        //客户行业id
        tradeId: "",
        email: "",
        address: "",
        //市场活动id
        activityId: "",
        // 市场活动
        activity: "",
        //所属地线索池
        cluePoolId: "",
        //制单人
        createPeople: "",
        //制单人id
        createPeopleId: "",
        remark: "",
        //负责人id
        salesmanId: "",
        salesman: "",
      },
      rules: {
        name: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/\d/) == -1) {
                callback();
              } else {
                callback(new Error("不能含有数字"));
              }
            },
            trigger: "blur",
          },
        ],
        phone: [{ required: true, message: "请输入", trigger: "blur" }],
        company: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/\d/) == -1) {
                callback();
              } else {
                callback(new Error("不能含有数字"));
              }
            },
            trigger: "blur",
          },
        ],
        title: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/\d/) == -1) {
                callback();
              } else {
                callback(new Error("不能含有数字"));
              }
            },
            trigger: "blur",
          },
        ],
      },
    };
  },
  created() {
    this.init();
  },
  mounted() {
    if (this.formData != null) {
      this.form = this.formData;
    }
    if (this.activeName != "clue") {
      delete this.form.salesman;
      delete this.form.salesmanId;
    }
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    handleActiveId(row) {
      this.form.activityId = row.id;
      this.form.activity = row.name;
      this.dialogActive = false;
    },
    async handleActive() {
      let config = await getActiveConfig();
      let data = await getdataActive();
      if (config.success) {
        this.tableConfiguration = config.data.content;
      }
      if (data.success) {
        data.data.content.forEach((v) => {
          switch (v.state) {
            case "SAVED":
              v.state = "保存";
          }
        });
        this.tableData = data.data.content;
        this.dialogActive = true;
      }
    },
    checkPhone() {
      let regPhone = /^1[3456789]\d{9}$/;
      if (this.form.phone != "" && !regPhone.test(this.form.phone)) {
        this.$message.error("手机号格式不正确");
        this.form.phone = "";
      }
    },
    checkEmail() {
      let regEmail =
        /^[A-Za-z0-9\u4e00-\u9fa5]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/;
      if (this.form.email != "" && !regEmail.test(this.form.email)) {
        this.$message.error("邮箱格式不正确");
        this.form.email = "";
      }
    },
    async init() {
      //获取下拉数据
      let trades = await trade();
      // let cluePools = await cluepollDownData();
      let customerLvs = await customerLv();
      let getusers = await getuser();
      let clueSources = await clueSource();
      this.clueSources = clueSources.data.content;
      this.customerLvs = customerLvs.data.content;
      this.trades = trades.data.content;
      // this.cluePools = cluePools.data.content;
      this.userdata = getusers.data.content;
    },
    getname() {
      this.trades.forEach((v) => {
        if (v.value == this.form.trade) {
          this.form.trade = v.label;
        }
      });
      this.clueSources.forEach((v) => {
        if (v.value == this.form.clueSourceId) {
          this.form.clueSource = v.label;
        }
      });
      this.customerLvs.forEach((v) => {
        if (v.value == this.form.customerLvId) {
          this.form.customerLv = v.label;
        }
      });
      this.userdata.forEach((v) => {
        if (v.value == this.form.salesmanId) {
          this.form.salesman = v.label;
        }
      });
    },
    save() {
      this.$refs["ruleform"].validate(async (v) => {
        if (v) {
          this.getname();
          let id = this.form.id;
          //修改人
          if (id) {
            let modifiedPeopleId = this.$store.state.user.user.id;
            this.form.modifiedPeopleId = modifiedPeopleId;
          }
          //未选中负责人id
          if (this.form.salesmanId == "") {
            let factoryId = this.$store.state.user.user.id;
            this.form.salesmanId = factoryId;
          }

          let add = await save(this.form);

          if (add.success) {
            if (id) {
              this.$message({
                message: "编辑成功",
                type: "success",
              });
            } else {
              this.$message({
                message: "添加成功",
                type: "success",
              });
            }
            this.$emit("handleAddTrue", true);
            this.$layer.close(this.layerid);
          }
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.tabs_title {
  display: inline-block;
  font-weight: bold;
  color: black;
  &::before {
    content: "";
    display: inline-block;
    width: 4px;
    margin: 0px 10px;
    height: 14px;
    background-color: #1d92ff;
  }
}
.form {
  padding: 22px;
  // display: flex;
  // flex-wrap: wrap;
  // justify-content: space-between;
  > .el-form-item {
    width: 50%;
    box-sizing: border-box;
  }
}
</style>
