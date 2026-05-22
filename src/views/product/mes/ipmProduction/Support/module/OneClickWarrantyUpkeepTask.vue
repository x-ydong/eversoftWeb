<template>
  <div class="app-container" style="background: #f3f3f3">
    <header>
      <template v-for="(item, index) in buttonData">
        <!-- v-permission="item.permission"   -->
        <el-button
          :key="index"
          @click="clickFormBtn(item.type)"
          :type="item.type"
          :icon="item.icon"
          size="small"
          v-if="item.states.includes(state)"
          >{{ item.text }}
        </el-button>
      </template>
    </header>

    <div class="form-box">
      <el-form inline v-model="form" ref="ruleForm">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="form-box-item">
              <label>保养名称</label>
              <el-form-item class="input-class">
                <el-input v-model="form.name" placeholder="请输入内容" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="form-box-item">
              <label>提醒手机</label>
              <el-form-item class="input-class">
                <el-input v-model="form.tel" placeholder="请输入内容" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="form-box-item">
              <label>发送提醒</label>
              <el-form-item class="input-class" prop="repairer">
                <el-checkbox v-model="form.isRemind" />
              </el-form-item>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="form-box-item">
              <label style="width: 1rem">保养开始时间</label>
              <el-form-item class="input-class">
                <el-date-picker
                  v-model="form.beginTime"
                  type="datetime"
                  format="yyyy-MM-dd HH:mm:ss"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  style="width: 100%"
                  size="mini"
                />
              </el-form-item>
            </div>
          </el-col>
        </el-row>
      </el-form>

      <el-table
        :data="topTableData"
        stripe
        style="width: 100%; margin-bottom: 0.1rem"
      >
        <template v-for="item in topTableColumn">
          <el-table-column
            :prop="item.fieldName"
            :label="item.label"
            :key="item.fieldName"
            :width="item.width"
          >
            <template slot-scope="scope">
              <el-select
                v-if="item.fieldName === 'peopleId'"
                v-model="scope.row.peopleId"
              >
                <el-option
                  v-for="(val, index) in userList"
                  :key="index"
                  :label="val.label"
                  :value="val.value"
                >
                </el-option>
              </el-select>

              <el-select
                v-else-if="item.fieldName === 'resourceDetailsId'"
                v-model="scope.row.resourceDetailsId"
              >
                <el-option
                  v-for="(val, index) in maintenanceProjectList"
                  :key="index"
                  :label="val.label"
                  :value="val.value"
                >
                </el-option>
              </el-select>

              <el-date-picker
                v-else-if="item.fieldName === 'beginTime'"
                v-model="scope.row.beginTime"
                type="datetime"
                :placeholder="item.label"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                size="mini"
              />

              <el-checkbox
                v-else-if="item.fieldName === 'isFinish'"
                v-model="scope.row.isFinish"
                size="mini"
              />

              <el-date-picker
                v-else-if="item.fieldName === 'endTime'"
                v-model="scope.row.endTime"
                type="datetime"
                :placeholder="item.label"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                size="mini"
              />

              <el-input v-else v-model="scope.row[scope.column.property]" />
            </template>
          </el-table-column>
        </template>

        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <el-button
              @click="topDel(scope.row, scope.$index)"
              type="text"
              size="small"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <el-table :data="downTableData" stripe style="width: 100%">
        <template v-for="item in downTableColumn">
          <el-table-column
            :prop="item.fieldName"
            :label="item.label"
            :key="item.fieldName"
            :width="item.width"
          >
            <template slot-scope="scope">
              <el-select
                v-if="item.fieldName === 'period'"
                v-model="scope.row.period"
              >
                <el-option
                  v-for="(val, index) in upkeepTypeList"
                  :key="index"
                  :label="val.label"
                  :value="val.value"
                >
                </el-option>
              </el-select>

              <el-select
                v-if="item.fieldName === 'resourceDetailsId'"
                v-model="scope.row.resourceDetailsId"
              >
                <el-option
                  v-for="(val, index) in maintenanceProjectList"
                  :key="index"
                  :label="val.label"
                  :value="val.value"
                >
                </el-option>
              </el-select>

              <el-input
                v-else-if="item.fieldName === 'number'"
                v-model="scope.row.number"
                @input="calcAmount(scope.row)"
              />

              <el-input
                v-else-if="item.fieldName === 'price'"
                v-model="scope.row.price"
                @input="calcAmount(scope.row)"
              />

              <el-input v-else v-model="scope.row[scope.column.property]" />
            </template>
            >
          </el-table-column>
        </template>

        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <el-button
              @click="downDel(scope.row, scope.$index)"
              type="text"
              size="small"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="remarks"></div>

    <footer>
      <TemplatePrint
        style="display: flex"
        :module-name="'REPAIR'"
        :print-template="print"
      />
      <div class="some-information">
        <ul>
          <li>
            <span>总金额：</span>
            <span>{{ totalAmount }}</span>
          </li>
          <li>
            <span>创建时间：</span>
            <span>{{ form.gmtCreate }}</span>
          </li>
          <li>
            <span>开单人：</span>
            <span>{{ form.createPeople }}</span>
          </li>
          <li>
            <span>审核人：</span>
            <span>{{ form.reviewPeople }}</span>
          </li>
        </ul>
      </div>
    </footer>

    <!-- 多选物料    -->
    <el-dialog
      v-if="showMultiple"
      class="material-dialog multiple-material"
      append-to-body
      :visible.sync="showMultiple"
      width="60%"
      lock-scroll
    >
      <Material @reception="reception" :father-material="materialDtos" />
    </el-dialog>
  </div>
</template>

<script>
import { getApiData } from "@/utils/configuration.js";
import Material from "@/components/material";
import crudmr from "@/api/base/machineR";
import { planSave, planReview, planUnreview } from "@/api/base/upkeepTask.js";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import TemplatePrint from "@/components/TemplatePrint";
export default {
  props: {
    machList: {
      type: Array,
      default: () => [],
    },
    machId: {
      type: String,
      default: "",
    },
  },
  components: {
    TemplatePrint,
    Treeselect,
    Material,
  },
  data() {
    return {
      topTableColumn: [
        {
          id: "1013001001",
          layoutId: "1013",
          userId: "1",
          sort: 10,
          fieldName: "project",
          label: "保养项目",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [
            {
              required: true,
              message: "必填项",
              trigger: "blur",
            },
          ],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: true,
        },
        {
          id: "1013002001",
          layoutId: "1013",
          userId: "1",
          sort: 10,
          fieldName: "details",
          label: "保养详情",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [
            {
              required: true,
              message: "必填项",
              trigger: "blur",
            },
          ],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: true,
        },
        {
          id: "1013003001",
          layoutId: "1013",
          userId: "1",
          sort: 20,
          fieldName: "peopleId",
          label: "保养人",
          width: 100,
          inputType: "select",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "/acl/combo/user",
          validateRules: [],
          filterable: true,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013005001",
          layoutId: "1013",
          userId: "1",
          sort: 20,
          fieldName: "beginTime",
          label: "实际保养开始时间",
          width: 150,
          inputType: "datetime",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013007001",
          layoutId: "1013",
          userId: "1",
          sort: 20,
          fieldName: "endTime",
          label: "实际保养结束时间",
          width: 150,
          inputType: "datetime",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013030001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "remark1",
          label: "自定义1",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013031001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "remark2",
          label: "自定义2",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013032001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "remark3",
          label: "自定义3",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013033001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "remark4",
          label: "自定义4",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013034001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "remark5",
          label: "自定义5",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013035001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "isFinish",
          label: "确认完成",
          width: 100,
          inputType: "checkbox",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1013036001",
          layoutId: "1013",
          userId: "1",
          sort: 30,
          fieldName: "resourceDetailsId",
          label: "关联项目",
          width: 100,
          inputType: "select",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "acl/combo/maintenanceProject",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
      ],
      downTableColumn: [
        {
          id: "1020001001",
          layoutId: "1020",
          userId: "1",
          sort: 10,
          fieldName: "name",
          label: "名称",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020002001",
          layoutId: "1020",
          userId: "1",
          sort: 20,
          fieldName: "size",
          label: "尺寸",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020003001",
          layoutId: "1020",
          userId: "1",
          sort: 30,
          fieldName: "brand",
          label: "品牌",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020005001",
          layoutId: "1020",
          userId: "1",
          sort: 40,
          fieldName: "unit",
          label: "单位",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020007001",
          layoutId: "1020",
          userId: "1",
          sort: 50,
          fieldName: "price",
          label: "价格",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020008001",
          layoutId: "1020",
          userId: "1",
          sort: 60,
          fieldName: "number",
          label: "数量",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020009001",
          layoutId: "1020",
          userId: "1",
          sort: 70,
          fieldName: "amount",
          label: "金额",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020010001",
          layoutId: "1020",
          userId: "1",
          sort: 80,
          fieldName: "manufacturer",
          label: "厂商",
          width: 114,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020012001",
          layoutId: "1020",
          userId: "1",
          sort: 81,
          fieldName: "useTime",
          label: "使用时间",
          width: 100,
          inputType: "text",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020013001",
          layoutId: "1020",
          userId: "1",
          sort: 82,
          fieldName: "useTimes",
          label: "使用次数",
          width: 100,
          inputType: "text",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020014001",
          layoutId: "1020",
          userId: "1",
          sort: 83,
          fieldName: "period",
          label: "周期",
          width: 100,
          inputType: "select",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "acl/combo/upkeepType",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020015001",
          layoutId: "1020",
          userId: "1",
          sort: 84,
          fieldName: "value",
          label: "阈值",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020035001",
          layoutId: "1020",
          userId: "1",
          sort: 85,
          fieldName: "resourceDetailsId",
          label: "保养项目",
          width: 100,
          inputType: "select",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "acl/combo/maintenanceProject",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020030001",
          layoutId: "1020",
          userId: "1",
          sort: 300,
          fieldName: "remark1",
          label: "自定义1",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020031001",
          layoutId: "1020",
          userId: "1",
          sort: 301,
          fieldName: "remark2",
          label: "自定义2",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020032001",
          layoutId: "1020",
          userId: "1",
          sort: 302,
          fieldName: "remark3",
          label: "自定义3",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020033001",
          layoutId: "1020",
          userId: "1",
          sort: 303,
          fieldName: "remark4",
          label: "自定义4",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
        {
          id: "1020034001",
          layoutId: "1020",
          userId: "1",
          sort: 304,
          fieldName: "remark5",
          label: "自定义5",
          width: 100,
          inputType: "input",
          visible: true,
          readonly: false,
          layoutType: "table",
          dataSource: "",
          validateRules: [],
          filterable: false,
          authConfig: null,
          docId: "1916362084334559234",
          sortable: false,
          source: null,
          sourceId: null,
          required: false,
        },
      ],
      materialDtos: [],
      showMultiple: false,
      form: {
        machineId: "",
        name: "",
        tel: "",
        details: "",
        people: "",
        projects: "",
        maintenanceTaskDetailsDtoList: [],
        accessoriesDtoList: [],
        accessoriesDtoDelList: [],
        delList: [],
        isRemind: false,
        beginTime: "",
      },
      delList: [],
      accessoriesDelList: [],
      print: {
        // 打印数据
        main: [],
        details: [],
      },
      state: "SAVED",
      userList: [],
      maintenanceProjectList: [],
      upkeepTypeList: [],
      maintenanceProjectList: [],
      topTableData: [],
      downTableData: [],
      buttonData: [
        {
          text: "添加",
          type: "add",
          states: ["SAVED"],
        },
        {
          text: "保存",
          type: "save",
          states: ["SAVED"],
        },
        {
          text: "审核",
          type: "review",
          states: ["SAVED"],
        },
        {
          text: "反审核",
          type: "unReview",
          states: ["REVIEWED"],
        },
        {
          text: "完成",
          type: "finish",
          states: ["REVIEWED"],
        },
        {
          text: "导入物料",
          type: "material",
          states: ["SAVED"],
        },
      ],
      totalAmount: 0,
    };
  },
  created() {
    this.getRepairType();
    this.getTableSelectData();
  },
  methods: {
    calcAmount(row) {
      row.amount = row.number * row.price;
      this.totalAmountFn();
    },
    totalAmountFn() {
      this.totalAmount = 0;
      for (let item of this.downTableData) {
        this.totalAmount += item.amount * 1;
      }
    },
    topDel(row, index) {
      if (row.id) {
        this.delList.push(row.id);
      }
      this.topTableData.splice(index, 1);
      console.log(row, index);
    },
    downDel(row, index) {
      if (row.id) {
        this.accessoriesDelList.push(row.id);
      }
      this.downTableData.splice(index, 1);
    },

    async getTableSelectData() {
      try {
        const res1 = await getApiData("/acl/combo/user");
        const res2 = await getApiData("/acl/combo/upkeepType");
        const res3 = await getApiData("/acl/combo/maintenanceProject");

        this.userList = res1.data.content;
        this.upkeepTypeList = res2.data.content;
        this.maintenanceProjectList = res3.data.content;
      } catch (error) {
        console.log(error, "error");
      }
    },

    printTemplate() {
      const printTemplates = JSON.parse(JSON.stringify(this.form));
      if (printTemplates.details) {
        this.print.details = [...printTemplates.details];
      } else {
        this.print.details = [];
      }
      delete printTemplates.details;
      this.print.main.push(printTemplates);
    },

    // 获取维修类型
    getRepairType() {
      crudmr.queryAllType().then((res) => {
        if (res.success) {
          this.types = res.data.content;
        }
      });
    },
    reception(val) {
      console.log("val", val);
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
        this.downTableData.forEach((item_2, index, arr) => {
          val.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
              val.splice(index, 1);
            }
          });
        });

        const arr = [];
        val.forEach((item) => {
          arr.push({
            amount: (0).toFixed(this.amountDecimal),
            arriveDate: item.arriveDate,
            materialId: item.materialId,
            name: item.name,
            warehouseId: item.warehouseId,
            locationId: item.locationId,
            number: (0).toFixed(this.numberDecimal),
            price: item.finalPrice
              ? item.finalPrice.toFixed(this.priceDecimal)
              : 0,
            remark: item.remark,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            size: item.size,
            unit: item.unit,
            unit2: item.unit2,
            workCode: item.workCode,
            qcLevelType: item.qcLevelType ? item.qcLevelType : null,
            workId: item.workId,
            taxPrice: (0).toFixed(this.priceDecimal),
            taxAmount: (0).toFixed(this.amountDecimal),
            batchNo: item.batchNo ? item.batchNo : "",
          });
        });
        this.downTableData = arr;
        this.showMultiple = false;
      }
    },

    clickFormBtn(type) {
      switch (type) {
        case "add":
          this.addFn();
          break;
        case "save":
          this.saveFn();
          break;
        case "review":
          this.reviewFn();
          break;
        case "unReview":
          this.disReviewFn();
          break;
        case "finish":
          this.finishFn();
          break;
        case "material":
          this.showMultiple = true;
          break;
      }
    },
    addFn() {
      let obj = {};
      for (let item of this.topTableColumn) {
        for (let key in item) {
          if (key == "fieldName") {
            obj[item[key]] = "";
          }
        }
      }
      this.topTableData.push(obj);
    },
    saveFn() {
      if (!this.form.name) {
        this.$message.warning("请填写保养名称");
        return;
      }
      if (!this.form.beginTime) {
        this.$message.warning("请填写保养开始时间");
        return;
      }
      if (!this.topTableData.length) {
        this.$message.warning("请添加数据");
        return;
      }

      this.form.machineId = this.machId;

      let detail = "";
      let people = "";
      let project = "";

      for (const item of this.topTableData) {
        this.userList.forEach((i) => {
          if (item.peopleId == i.key) {
            item.people = i.label;
          }
        });
        detail += item.details + ",";
        people += item.people + ",";
        project += item.project + ",";
      }

      this.form.details = detail.substring(0, detail.length - 1);
      this.form.people = people.substring(0, people.length - 1);
      this.form.projects = project.substring(0, project.length - 1);

      this.form.maintenanceTaskDetailsDtoList = this.topTableData;
      this.form.accessoriesDtoList = this.downTableData;

      this.form.delList = this.delList;
      this.form.accessoriesDtoDelList = this.accessoriesDelList;

      planSave(this.form).then((res) => {
        if (res.success) {
          this.form = res.data.content;
          this.state = res.data.content.state;
          this.$message.success("保存成功！");
          this.totalAmountFn();
        } else {
          this.$message.success("保存失败！");
        }
      });
    },
    reviewFn() {
      planReview(this.form).then((res) => {
        if (res.success) {
          this.form = res.data.content;
          this.state = res.data.content.state;
          this.printTemplate();
          this.$message.success("审核成功！");
        } else {
          this.$message.success("审核失败！");
        }
      });
    },
    disReviewFn() {
      planUnreview(this.form.id).then((res) => {
        if (res.success) {
          this.form = res.data.content;
          this.state = res.data.content.state;
          this.printTemplate();
          this.$message.success("反审核成功！");
        }
      });
    },

    // finishFn() {
    //   crudmr.finish(this.form.id).then((res) => {
    //     if (res.success) {
    //       this.$message.success("完成成功！");
    //       this.state = "FINISHED";
    //     }
    //   });
    // },
  },
};
</script>

<style lang="scss" scoped>
header {
  display: flex;
  background: #ffffff;
  padding: 0.14rem 0.15rem;
  box-sizing: border-box;
  margin-bottom: 0.08rem;
}

.form-box {
  font-size: 0.16rem;
  background: #ffffff;
  margin-bottom: 0.08rem;
  box-sizing: border-box;
  padding: 0.16rem;
  .form-box-item {
    display: flex;
    align-items: center;
    margin-bottom: 0.18rem;
    label {
      margin-right: 0.08rem;
      width: 0.9rem;
    }
    .input-class {
      width: 2rem;
      margin-bottom: 0;
    }
  }
}

.remarks {
  background: #ffffff;
  margin-bottom: 0.08rem;
  font-size: 0.16rem;
  ul {
    li {
      align-items: center;
      box-sizing: border-box;
      padding: 0.16rem 0.17rem;
      display: flex;
      box-sizing: border-box;
      label {
        width: 0.8rem;
      }
    }
  }
}
footer {
  align-items: center;
  justify-content: space-between;
  display: flex;
  background: #ffffff;
  padding: 0.14rem 0.4rem;
  box-sizing: border-box;
}

.some-information {
  font-size: 0.16rem;
  ul {
    display: flex;
    li {
      margin-right: 0.34rem;
      span {
        &:first-child {
          color: #86909c;
        }
      }
    }
  }
}
</style>
